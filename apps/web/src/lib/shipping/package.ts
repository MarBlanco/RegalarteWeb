/**
 * Envío calculado según el paquete (peso y medidas de lo que se despacha).
 *
 * Todavía no hay tarifas definidas: el costo es 0 y el checkout muestra "A coordinar".
 * Este módulo deja armado el camino: los productos ya pueden cargar su paquete
 * (Productos → Paquete de envío) y `summarizePackage` lo suma por pedido. Cuando se
 * definan las tarifas, solo cambia `quoteShippingCost`; nada más del pedido se toca.
 */
export interface PackageSpec {
  weightGrams?: number | null
  lengthCm?: number | null
  widthCm?: number | null
  heightCm?: number | null
}

export interface PackageLine {
  quantity: number
  shippingPackage?: PackageSpec | null
}

export interface PackageSummary {
  /** Peso total en gramos (suma de lo que tiene peso cargado). */
  weightGrams: number
  /** Volumen total en cm³ (suma de lo que tiene las tres medidas cargadas). */
  volumeCm3: number
  /** false si algún producto no tiene paquete cargado: el cálculo sería incompleto. */
  complete: boolean
}

function positive(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

export function summarizePackage(lines: ReadonlyArray<PackageLine>): PackageSummary {
  let weightGrams = 0
  let volumeCm3 = 0
  let complete = lines.length > 0
  for (const line of lines) {
    const quantity = Math.max(1, Math.floor(line.quantity) || 1)
    const spec = line.shippingPackage
    const weight = positive(spec?.weightGrams)
    const volume = positive(spec?.lengthCm) * positive(spec?.widthCm) * positive(spec?.heightCm)
    if (weight === 0 || volume === 0) complete = false
    weightGrams += weight * quantity
    volumeCm3 += volume * quantity
  }
  return { weightGrams, volumeCm3, complete }
}

/** Costo de envío en pesos. 0 hasta que se definan las tarifas por paquete. */
export function quoteShippingCost(_pkg: PackageSummary): number {
  return 0
}
