import { NextResponse } from 'next/server'
import { clientIp, rateLimit, type RateRule } from './rate-limit'

/** Devuelve una respuesta 429 si la IP superó el límite de ese endpoint; si no, null. */
export function tooManyRequests(
  req: Pick<Request, 'headers'>,
  name: string,
  rule: RateRule,
  body: Record<string, unknown> = { ok: false, error: 'Demasiados intentos. Probá de nuevo en unos minutos.' },
): NextResponse | null {
  const result = rateLimit(`${name}:${clientIp(req)}`, rule)
  if (result.ok) return null
  return NextResponse.json(body, {
    status: 429,
    headers: { 'Cache-Control': 'no-store', 'Retry-After': String(result.retryAfter) },
  })
}
