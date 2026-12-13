/**
 * Orders: calculo puro de lineas y totales a partir de precios de la DB.
 *
 * AUDIT-004: los precios de la orden NO se toman del payload del cliente.
 * `buildLinesFromProducts` resuelve el precio unitario desde el Producto
 * en la base (via `ProductPricingSource`) aplicando las reglas de pricing
 * de `lib/cart/pricing.ts`. El snapshot que recibe del cliente solo aporta
 * `id` (variante), `productId` y `quantity`; identidad y precios provienen
 * de la DB.
 *
 * Se rechaza la orden (OrderRejectedError) si el producto no existe, no
 * esta activo o no esta comprable (agotado manual o sin stock), evitando
 * crear ordenes de productos inexistentes, despublicados o agotados.
 */

import { quantityCap, resolveUnitPrice } from '@/lib/cart/pricing'
import type { CartProductSnapshot, CartMode } from '@/lib/cart/types'
import type { PackageSpec } from '@/lib/shipping/package'
import type {
  CreateOrderInput,
  OrderItemLine,
  OrderTotals,
} from './types'

/**
 * Subconjunto de campos de Product que el pricing server-side necesita.
 * Permite desacoplar el calculo del tipo generado de Payload y testear
 * sin cargar la config.
 */
export interface ProductPricingSource {
  id: number
  title: string
  slug: string
  price: number
  compareAtPrice?: number | null
  wholesalePrice?: number | null
  isWholesaleAvailable?: boolean | null
  active?: boolean | null
  soldOut?: boolean | null
  stock?: number | null
  /** Paquete de envío (peso y medidas), si el producto lo tiene cargado. */
  shippingPackage?: PackageSpec | null
}

/** Error tipado para productos no disponibles. El route handler lo traduce a HTTP. */
export class OrderRejectedError extends Error {
  code: string
  constructor(message: string, code = 'UNAVAILABLE') {
    super(message)
    this.code = code
  }
}

export function parseProductId(productId: string): number {
  const n = Number.parseInt(productId, 10)
  return Number.isFinite(n) && n > 0 ? n : NaN
}

function buildSnapshot(
  item: CreateOrderInput['items'][number],
  product: ProductPricingSource,
): CartProductSnapshot {
  return {
    id: item.id,
    productId: item.productId,
    slug: product.slug,
    name: product.title,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? null,
    wholesalePrice: product.wholesalePrice ?? null,
    isWholesaleAvailable: Boolean(product.isWholesaleAvailable),
    image: item.image ?? null,
  }
}

function normalizeQuantity(value: number): number {
  return Math.max(1, Math.floor(value))
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

export function buildLinesFromProducts(
  input: CreateOrderInput,
  productsById: ReadonlyMap<number, ProductPricingSource>,
): OrderItemLine[] {
  // Un mismo producto puede venir en varias líneas: el stock se compara con el total pedido.
  const requested = new Map<number, number>()
  for (const item of input.items) {
    const id = parseProductId(item.productId)
    requested.set(id, (requested.get(id) ?? 0) + normalizeQuantity(item.quantity))
  }

  return input.items.map((item) => {
    const productId = parseProductId(item.productId)
    const product = productsById.get(productId)

    if (
      !product ||
      product.active === false ||
      product.soldOut === true ||
      (typeof product.stock === 'number' &&
        Number.isFinite(product.stock) &&
        product.stock <= 0)
    ) {
      throw new OrderRejectedError(
        `Producto no disponible (id=${item.productId})`,
      )
    }

    // Tope por producto (10) o el stock, el que sea menor.
    if ((requested.get(productId) ?? 0) > quantityCap(product.stock)) {
      throw new OrderRejectedError(
        `Cantidad superior al máximo permitido (id=${item.productId})`,
        'QUANTITY',
      )
    }

    const quantity = normalizeQuantity(item.quantity)
    const unitPrice = resolveUnitPrice(buildSnapshot(item, product), input.mode)
    if (!(unitPrice > 0)) {
      throw new OrderRejectedError(
        `Precio inválido para la venta (id=${item.productId})`,
      )
    }
    const lineTotal = roundMoney(unitPrice * quantity)

    return {
      productId: item.productId,
      slug: product.slug,
      name: product.title,
      quantity,
      unitPrice,
      lineTotal,
    }
  })
}

export function buildTotals(
  lines: ReadonlyArray<OrderItemLine>,
  discount = 0,
  shipping = 0,
): OrderTotals {
  const subtotal = roundMoney(
    lines.reduce((acc, line) => acc + line.lineTotal, 0),
  )
  const safeDiscount = Math.min(
    subtotal,
    Math.max(0, Number.isFinite(discount) ? discount : 0),
  )
  const safeShipping = Number.isFinite(shipping) ? Math.max(0, shipping) : 0
  return {
    subtotal,
    shipping: roundMoney(safeShipping),
    discount: roundMoney(safeDiscount),
    total: roundMoney(subtotal - safeDiscount + safeShipping),
  }
}