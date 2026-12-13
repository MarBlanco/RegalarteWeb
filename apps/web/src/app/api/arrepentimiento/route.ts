import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { parseWithdrawal } from '@/lib/withdrawal'
import { tooManyRequests } from '@/lib/rate-limit-response'

export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }

/**
 * POST /api/arrepentimiento — registra un pedido de revocación de compra.
 * Body: { orderNumber, email, reason?, website? }. `website` es un campo trampa (honeypot).
 */
export async function POST(req: Request) {
  const limited = tooManyRequests(req, 'arrepentimiento', { limit: 5, windowMs: 10 * 60_000 })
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
  const parsed = parseWithdrawal(body)
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400, headers: NO_STORE })
  }
  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'withdrawal-requests',
      data: { ...parsed.value, status: 'pending' },
      overrideAccess: true,
    })
    return NextResponse.json({ ok: true }, { headers: NO_STORE })
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No pudimos registrar tu pedido. Escribinos por WhatsApp.' },
      { status: 500, headers: NO_STORE },
    )
  }
}
