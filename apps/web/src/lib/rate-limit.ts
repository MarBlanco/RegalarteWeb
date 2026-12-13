/**
 * Límite de intentos por IP, en memoria (ventana deslizante).
 *
 * Limitación conocida: en Vercel cada instancia serverless tiene su propia memoria, así que el
 * tope real es "por instancia". Frena el abuso simple (probar cupones, spam de formularios) sin
 * servicios externos. Si se necesita un tope global, cambiar `hit` por un contador compartido
 * (Redis/KV) manteniendo esta misma interfaz.
 */
export interface RateRule {
  limit: number
  windowMs: number
}

export interface RateResult {
  ok: boolean
  /** Segundos hasta poder reintentar (0 si ok). */
  retryAfter: number
}

const hits = new Map<string, number[]>()
const MAX_KEYS = 5000

export function rateLimit(key: string, rule: RateRule, now: number = Date.now()): RateResult {
  const since = now - rule.windowMs
  const recent = (hits.get(key) ?? []).filter((t) => t > since)
  if (recent.length >= rule.limit) {
    hits.set(key, recent)
    return { ok: false, retryAfter: Math.max(1, Math.ceil((recent[0] + rule.windowMs - now) / 1000)) }
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > MAX_KEYS) {
    for (const [k, times] of hits) {
      if (times.every((t) => t <= since)) hits.delete(k)
      if (hits.size <= MAX_KEYS) break
    }
  }
  return { ok: true, retryAfter: 0 }
}

/** IP del cliente según los encabezados del proxy (Vercel pone la real primero). */
export function clientIp(req: Pick<Request, 'headers'>): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip')?.trim() || 'unknown'
}

/** Solo para tests. */
export function resetRateLimits(): void {
  hits.clear()
}
