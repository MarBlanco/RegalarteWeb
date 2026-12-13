/**
 * Baja de stock al confirmarse el pago.
 *
 * Regla: el stock baja UNA vez, cuando el pedido pasa a `paid` (webhook de Mercado Pago o
 * cambio manual en el admin). Un pedido pendiente o abandonado no reserva unidades. Los
 * productos sin stock cargado (null) no se tocan, y el stock nunca queda negativo.
 * Un reembolso no repone stock solo: el equipo decide si la mercadería vuelve a la venta.
 */
export interface StockItem {
  product: unknown
  quantity?: number | null
}

/** Unidades vendidas por producto (suma de líneas repetidas; ignora datos inválidos). */
export function unitsByProduct(items: ReadonlyArray<StockItem> | null | undefined): Map<number, number> {
  const out = new Map<number, number>()
  for (const item of items ?? []) {
    const raw =
      typeof item.product === 'object' && item.product !== null
        ? (item.product as { id?: unknown }).id
        : item.product
    const id = Number(raw)
    const qty = Math.floor(Number(item.quantity))
    if (!Number.isInteger(id) || id <= 0 || !Number.isFinite(qty) || qty <= 0) continue
    out.set(id, (out.get(id) ?? 0) + qty)
  }
  return out
}

/** true solo en el cambio real a `paid` (no en ediciones de un pedido que ya estaba pago). */
export function becamePaid(
  previousStatus: unknown,
  nextStatus: unknown,
): boolean {
  return nextStatus === 'paid' && previousStatus !== 'paid'
}

/**
 * Descuenta el stock con una sola sentencia atómica por producto (sin leer y escribir, así dos
 * pagos simultáneos no pisan el valor). `run` ejecuta SQL parametrizado.
 */
export async function decrementStock(
  run: (productId: number, units: number) => Promise<unknown>,
  items: ReadonlyArray<StockItem> | null | undefined,
): Promise<{ applied: number; failed: number[] }> {
  let applied = 0
  const failed: number[] = []
  for (const [productId, units] of unitsByProduct(items)) {
    try {
      await run(productId, units)
      applied += 1
    } catch {
      failed.push(productId)
    }
  }
  return { applied, failed }
}
