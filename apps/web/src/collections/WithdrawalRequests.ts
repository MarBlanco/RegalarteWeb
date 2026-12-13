import type { CollectionConfig } from 'payload'

/**
 * Solicitudes de arrepentimiento (revocación de la compra, Ley 24.240 art. 34).
 * El alta pública pasa por `/api/arrepentimiento` (Local API); solo admin lee y gestiona.
 */
const adminOnly = ({ req: { user } }: { req: { user: unknown } }) =>
  (user as { role?: string } | null)?.role === 'admin'

export const WithdrawalRequests: CollectionConfig = {
  slug: 'withdrawal-requests',
  labels: { singular: 'Arrepentimiento', plural: 'Arrepentimientos' },
  admin: {
    useAsTitle: 'orderNumber',
    group: 'Operación',
    description:
      'Pedidos de revocación de compra (10 días corridos). Responder por correo con la constancia y coordinar la devolución; los gastos de devolución son del vendedor.',
    defaultColumns: ['orderNumber', 'email', 'status', 'createdAt'],
    listSearchableFields: ['orderNumber', 'email'],
  },
  access: {
    read: adminOnly,
    create: () => false,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    { name: 'orderNumber', type: 'text', required: true, index: true, label: 'Número de pedido' },
    { name: 'email', type: 'email', required: true, label: 'Correo' },
    { name: 'reason', type: 'textarea', label: 'Motivo (opcional)' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      required: true,
      label: 'Estado',
      options: [
        { label: 'Pendiente', value: 'pending' },
        { label: 'Atendida', value: 'handled' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}
