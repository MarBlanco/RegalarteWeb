/**
 * Seguimiento del envío. Lo carga el equipo al despachar (Pedidos → Seguimiento);
 * no se inventa ningún dato: sin código no hay botón.
 */
export const CARRIERS = ['cargo', 'correo_argentino', 'other'] as const
export type Carrier = (typeof CARRIERS)[number]

export const CARRIER_LABEL: Record<Carrier, string> = {
  cargo: 'Cargo',
  correo_argentino: 'Correo Argentino',
  other: 'el transportista',
}

/**
 * Página oficial de seguimiento. Solo figuran las verificadas; de las demás
 * se muestra el código para consultarlo a mano (sin enlace inventado).
 */
const TRACKING_PAGE: Partial<Record<Carrier, string>> = {
  correo_argentino: 'https://www.correoargentino.com.ar/seguimiento-de-envios',
}

export interface OrderTracking {
  carrier?: string | null
  code?: string | null
}

export interface ResolvedTracking {
  carrier: Carrier
  carrierLabel: string
  code: string
  /** Página de seguimiento del transportista, si está verificada. */
  url: string | null
}

export function isCarrier(value: unknown): value is Carrier {
  return typeof value === 'string' && (CARRIERS as readonly string[]).includes(value)
}

/** null cuando todavía no se despachó (sin código cargado). */
export function resolveTracking(tracking: OrderTracking | null | undefined): ResolvedTracking | null {
  const code = typeof tracking?.code === 'string' ? tracking.code.trim() : ''
  if (!code) return null
  const carrier: Carrier = isCarrier(tracking?.carrier) ? tracking.carrier : 'other'
  return {
    carrier,
    carrierLabel: CARRIER_LABEL[carrier],
    code,
    url: TRACKING_PAGE[carrier] ?? null,
  }
}
