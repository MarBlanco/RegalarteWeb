/** Aviso de pocas unidades, solo con el stock real cargado (1 a 5). Sin stock cargado no se muestra nada. */
export const LOW_STOCK_MAX = 5

export function lowStock(stock: number | null | undefined): string | null {
  if (typeof stock !== 'number' || !Number.isFinite(stock)) return null
  const n = Math.floor(stock)
  if (n < 1 || n > LOW_STOCK_MAX) return null
  return n === 1 ? '¡Queda la última unidad!' : `Quedan ${n} unidades.`
}
