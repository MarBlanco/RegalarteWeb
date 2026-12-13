import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { tooManyRequests } from '@/lib/rate-limit-response'

export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }

// Formato razonable de correo; la validación fuerte la hace el campo `email` de Payload.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * POST /api/newsletter — alta de un suscriptor desde el footer.
 *
 * Body: { email, website? }. `website` es un campo trampa (honeypot): si
 * viene con texto es un bot y se responde 200 sin guardar. Un correo ya
 * existente responde igual que uno nuevo (no revela quién está suscripto)
 * y reactiva a quien se había dado de baja.
 */
export async function POST(req: Request) {
  const limited = tooManyRequests(req, 'newsletter', { limit: 5, windowMs: 10 * 60_000 })
  if (limited) return limited
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Solicitud inválida' }, { status: 400, headers: NO_STORE })
  }
  const rec = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>

  if (typeof rec.website === 'string' && rec.website.trim() !== '') {
    return NextResponse.json({ ok: true }, { headers: NO_STORE })
  }

  const email = typeof rec.email === 'string' ? rec.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: 'Ingresá un correo válido' },
      { status: 400, headers: NO_STORE },
    )
  }

  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    const existing = found.docs[0] as { id: number | string; active?: boolean } | undefined
    if (existing) {
      if (existing.active === false) {
        await payload.update({
          collection: 'subscribers',
          id: existing.id,
          data: { active: true },
          overrideAccess: true,
        })
      }
      return NextResponse.json({ ok: true }, { headers: NO_STORE })
    }
    await payload.create({
      collection: 'subscribers',
      data: { email, active: true, source: 'footer' },
      overrideAccess: true,
    })
    return NextResponse.json({ ok: true }, { headers: NO_STORE })
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No pudimos suscribirte. Intentá de nuevo.' },
      { status: 500, headers: NO_STORE },
    )
  }
}
