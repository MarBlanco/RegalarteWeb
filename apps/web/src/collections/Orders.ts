import type { CollectionConfig } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import { canTransition, isOrderStatus } from '@/lib/orders/transitions'
import { becamePaid, decrementStock } from '@/lib/orders/stock'

/**
 * Orders: coleccion transaccional de pedidos creados por el checkout.
 *
 * Cada Order contiene un snapshot inmutable de los items del carrito
 * y los datos del cliente en el momento de la compra, alineado con
 * `lib/cart/types.ts` (CartItem snapshot) y los docs 13 (Database
 * Design) y 18 (Wholesale Strategy).
 *
 * `paymentProvider` y `paymentExternalId` son completados por el
 * provider de pago tras la inicializacion (TICKET-010). El campo
 * `status` refleja el ciclo de vida de la orden.
 *
 * Gestion administrativa (TICKET-014):
 *   - `read` y `update` permiten acceso a usuarios admin/staff.
 *   - El POST publico desde /api/orders (checkout) sigue funcionando
 *     porque crea por la Local API; la REST de Payload no crea pedidos.
 *   - `delete` permanece bloqueado: una Order nunca se borra, solo
 *     se anula cambiando `status` a cancelled.
 */
function isStaff(user: unknown): boolean {
  const role = (user as { role?: string } | null)?.role
  return role === 'admin' || role === 'staff'
}

function isAdmin(user: unknown): boolean {
  return (user as { role?: string } | null)?.role === 'admin'
}

/** Campos de dinero y de pago: solo el servidor (Local API) o un admin. */
const SERVER_ONLY_ACCESS = {
  create: ({ req: { user } }: { req: { user: unknown } }) => isAdmin(user),
  update: ({ req: { user } }: { req: { user: unknown } }) => isAdmin(user),
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Pedido', plural: 'Pedidos' },
  admin: {
    useAsTitle: 'orderNumber',
    description:
      'Pedidos generados por el checkout. El admin puede ver y actualizar el estado (p. ej. pending → paid). El storefront solo crea orders via POST /api/orders; nunca las lee.',
    defaultColumns: [
      'orderNumber',
      'status',
      'mode',
      'customer.email',
      'total',
      'paymentProvider',
      'createdAt',
    ],
    group: 'Operación',
    listSearchableFields: [
      'orderNumber',
      'customer.email',
      'customer.phone',
      'paymentExternalId',
    ],
  },
  access: {
    read: ({ req: { user } }) => {
      const u = user as { role?: string } | null
      if (!u) return false
      return u.role === 'admin' || u.role === 'staff'
    },
    // El checkout crea pedidos por la Local API (`payload.create`, sin
    // pasar por access control); la REST pública no puede crearlos.
    create: ({ req: { user } }) => isStaff(user),
    update: ({ req: { user } }) => {
      const u = user as { role?: string } | null
      if (!u) return false
      return u.role === 'admin' || u.role === 'staff'
    },
    delete: () => false,
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        // El stock baja una sola vez, al pasar a `paid` (webhook o cambio manual).
        if (operation !== 'update' || !becamePaid(previousDoc?.status, doc?.status)) return doc
        const drizzle = (req.payload.db as unknown as {
          drizzle?: { execute: (query: unknown) => Promise<unknown> }
        }).drizzle
        if (!drizzle) return doc
        const { failed } = await decrementStock(
          (productId, units) =>
            drizzle.execute(
              sql`UPDATE "products" SET "stock" = GREATEST("stock" - ${units}, 0) WHERE "id" = ${productId} AND "stock" IS NOT NULL`,
            ),
          doc.items,
        )
        if (failed.length > 0) {
          console.warn('[orders] no se pudo bajar el stock de algunos productos', {
            orderId: doc.id,
            productIds: failed,
          })
        }
        return doc
      },
    ],
    beforeChange: [
      ({ data, operation, originalDoc }) => {
        // AUDIT-005: bloquear transiciones de estado invalidas.
        // En create el estado parte de 'pending' (default). En update solo
        // se valida cuando el payload cambia el campo `status`.
        if (operation === 'update' && originalDoc && data?.status !== undefined) {
          const prev = originalDoc.status
          const next = data.status
          if (
            isOrderStatus(prev) &&
            isOrderStatus(next) &&
            !canTransition(prev, next)
          ) {
            throw new Error(`Transición de estado inválida: ${prev} -> ${next}`)
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Número de orden',
      admin: {
        position: 'sidebar',
        description: 'Identificador público human-readable (ej. RG-2026-00001).',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      label: 'Estado',
      options: [
        { label: 'Pendiente', value: 'pending' },
        { label: 'Pagada', value: 'paid' },
        { label: 'Rechazada', value: 'rejected' },
        { label: 'Cancelada', value: 'cancelled' },
        { label: 'Completada', value: 'fulfilled' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'mode',
      type: 'select',
      required: true,
      label: 'Modo de precios',
      options: [
        { label: 'Minorista', value: 'RETAIL' },
        { label: 'Mayorista', value: 'WHOLESALE' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'customer',
      type: 'group',
      label: 'Datos del cliente',
      fields: [
        { name: 'firstName', type: 'text', required: true, label: 'Nombre' },
        { name: 'lastName', type: 'text', required: true, label: 'Apellido' },
        { name: 'email', type: 'email', required: true, label: 'Email' },
        { name: 'phone', type: 'text', required: true, label: 'Teléfono' },
      ],
    },
    {
      name: 'address',
      type: 'group',
      label: 'Dirección de envío',
      fields: [
        { name: 'province', type: 'text', required: true, label: 'Provincia' },
        { name: 'city', type: 'text', required: true, label: 'Ciudad' },
        { name: 'street', type: 'text', required: true, label: 'Dirección' },
        { name: 'postalCode', type: 'text', required: true, label: 'Código postal' },
      ],
    },
    {
      name: 'notes',
      type: 'group',
      label: 'Observaciones',
      fields: [
        { name: 'message', type: 'textarea', label: 'Mensaje' },
      ],
    },
    {
      name: 'tracking',
      type: 'group',
      label: 'Seguimiento del envío',
      admin: {
        description:
          'Se completa al despachar (dentro de las 48 hs de pagado). Con el código cargado, el cliente ve "Seguir mi envío" en la página de su pedido.',
      },
      fields: [
        {
          name: 'carrier',
          type: 'select',
          label: 'Transportista',
          options: [
            { label: 'Cargo', value: 'cargo' },
            { label: 'Correo Argentino', value: 'correo_argentino' },
            { label: 'Otro', value: 'other' },
          ],
        },
        { name: 'code', type: 'text', label: 'Código de seguimiento' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'Items',
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
          label: 'Producto',
        },
        {
          name: 'slug',
          type: 'text',
          required: true,
          label: 'Slug',
        },
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Nombre',
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
          label: 'Cantidad',
        },
        {
          name: 'unitPrice',
          type: 'number',
          required: true,
          min: 0,
          label: 'Precio unitario',
        },
        {
          name: 'lineTotal',
          type: 'number',
          required: true,
          min: 0,
          label: 'Subtotal línea',
        },
      ],
    },
    {
      name: 'subtotal',
      access: SERVER_ONLY_ACCESS,
      type: 'number',
      required: true,
      min: 0,
      label: 'Subtotal',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'shipping',
      access: SERVER_ONLY_ACCESS,
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      label: 'Envío',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'couponCode',
      type: 'text',
      required: false,
      label: 'Cupón',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'discount',
      access: SERVER_ONLY_ACCESS,
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      label: 'Descuento',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'total',
      access: SERVER_ONLY_ACCESS,
      type: 'number',
      required: true,
      min: 0,
      label: 'Total',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'paymentProvider',
      access: SERVER_ONLY_ACCESS,
      type: 'select',
      required: false,
      label: 'Proveedor de pago',
      options: [
        { label: 'Mock', value: 'mock' },
        { label: 'Mercado Pago', value: 'mercadopago' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Completado por el provider tras la inicialización del pago.',
      },
    },
    {
      name: 'paymentExternalId',
      access: SERVER_ONLY_ACCESS,
      type: 'text',
      required: false,
      index: true,
      label: 'ID externo del pago',
      admin: {
        position: 'sidebar',
        description:
          'Identificador devuelto por el provider (preference_id, etc.).',
      },
    },
  ],
  timestamps: true,
}
