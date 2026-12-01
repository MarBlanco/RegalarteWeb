import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  getMpAccessToken,
  getMpOrder,
  getMpWebhookSecret,
  MpError,
} from '@/lib/mercadopago/client'
import {
  mpOutcome,
  validateMpOrderForPaid,
  verifyWebhookSignature,
} from '@/lib/mercadopago/webhook'

export const dynamic = 'force-dynamic'

const NO_STORE: ResponseInit['headers'] = {
  'Cache-Control': 'no-store, max-age=0',
}

interface OurOrder {
  id: number
  orderNumber: string
  status: string
  total: number
  paymentExternalId?: string | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * POST /api/webhooks/mercadopago — notificaciones de Mercado Pago.
 *
 * - Valida la firma HMAC (401 si no coincide). Sin secreto configurado
 *   no se procesa nada (500).
 * - Solo atiende tópico `order`; lo demás se ignora con 200.
 * - Ante la notificación, consulta la Order en MP y SOLO si pasa todas
 *   las validaciones (referencia, estado processed, ARS, montos) permite
 *   pending → paid. Los estados terminales de MP cierran el pedido:
 *   failed → rejected, canceled/expired → cancelled (solo si es la orden
 *   de MP vigente del pedido) y refunded → paid pasa a cancelled.
 * - Las transiciones son condicionales (`where status = <esperado>`):
 *   dos webhooks simultáneos no aplican el cambio dos veces.
 * - Un pago acreditado sobre un pedido ya cerrado no se pierde en
 *   silencio: queda un log estructurado (solo ids) para conciliar.
 * - Nunca confía en el body/query para el resultado.
 */
export async function POST(req: Request) {
  const secret = getMpWebhookSecret()
  if (!secret) {
    return NextResponse.json(
      { error: 'Webhook no configurado' },
      { status: 500, headers: NO_STORE },
    )
  }

  let body: unknown = null
  try {
    body = await req.json()
  } catch {
    body = null
  }
  const url = new URL(req.url)
  const bodyRec = isRecord(body) ? body : null
  // La firma cubre el `data.id` del query: es el único valor confiable.
  const dataId = url.searchParams.get('data.id')
  const type =
    url.searchParams.get('type') ??
    (typeof bodyRec?.type === 'string' ? bodyRec.type : null)

  const valid = verifyWebhookSignature(
    {
      xSignature: req.headers.get('x-signature'),
      xRequestId: req.headers.get('x-request-id'),
      dataId,
    },
    secret,
  )
  if (!valid) {
    return NextResponse.json({ error: 'Firma inválida' }, { status: 401, headers: NO_STORE })
  }
  if (!dataId) {
    return NextResponse.json({ error: 'Notificación inválida' }, { status: 400, headers: NO_STORE })
  }
  if (type !== 'order') {
    return NextResponse.json({ ok: true, ignored: 'non-order' }, { headers: NO_STORE })
  }

  const token = getMpAccessToken()
  if (!token) {
    return NextResponse.json(
      { error: 'Pagos no configurados' },
      { status: 500, headers: NO_STORE },
    )
  }

  try {
    let mpOrder
    try {
      mpOrder = await getMpOrder(dataId, { token })
    } catch (err) {
      if (err instanceof MpError && err.status === 404) {
        return NextResponse.json(
          { ok: true, ignored: 'mp-order-not-found' },
          { headers: NO_STORE },
        )
      }
      throw err
    }

    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'orders',
      where: { orderNumber: { equals: mpOrder.external_reference ?? '' } },
      limit: 1,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    } as never)
    const ours = (found.docs[0] ?? null) as OurOrder | null
    if (!ours) {
      return NextResponse.json(
        { ok: true, ignored: 'unknown-reference' },
        { headers: NO_STORE },
      )
    }

    // Actualización condicional: solo aplica si el pedido sigue en `from`.
    const transition = async (
      from: string,
      data: Record<string, unknown>,
    ): Promise<boolean> => {
      const res = (await payload.update({
        collection: 'orders',
        where: { id: { equals: ours.id }, status: { equals: from } },
        data,
        overrideAccess: true,
      } as never)) as { docs?: unknown[] }
      return Array.isArray(res?.docs) && res.docs.length > 0
    }
    const reply = (extra: Record<string, unknown>) =>
      NextResponse.json({ ok: true, orderId: ours.id, ...extra }, { headers: NO_STORE })

    const outcome = mpOutcome(mpOrder.status)

    if (outcome === 'paid') {
      if (ours.status === 'paid') return reply({ already: true })
      if (ours.status !== 'pending') {
        // Dinero acreditado sobre un pedido cerrado: requiere conciliación.
        console.warn('[mp-webhook] pago acreditado sobre pedido cerrado', {
          orderId: ours.id,
          orderStatus: ours.status,
          mpOrderId: mpOrder.id,
        })
        return reply({ ignored: `status-${ours.status}` })
      }
      const validation = validateMpOrderForPaid(mpOrder, {
        orderNumber: ours.orderNumber,
        total: Number(ours.total),
      })
      if (!validation.ok) {
        console.warn('[mp-webhook] orden de MP no válida para pagar', {
          orderId: ours.id,
          mpOrderId: mpOrder.id,
          reason: validation.reason,
        })
        return reply({ ignored: validation.reason })
      }
      const changed = await transition('pending', {
        status: 'paid',
        paymentProvider: 'mercadopago',
        paymentExternalId: mpOrder.id,
      })
      return reply(changed ? {} : { already: true })
    }

    if (outcome === 'rejected' || outcome === 'cancelled') {
      // Solo la orden de MP vigente cierra el pedido: una orden anterior
      // abandonada que vence no debe anular un intento posterior.
      if (ours.status !== 'pending' || ours.paymentExternalId !== mpOrder.id) {
        return reply({ ignored: `status-${ours.status}` })
      }
      const changed = await transition('pending', {
        status: outcome === 'rejected' ? 'rejected' : 'cancelled',
      })
      return reply(changed ? {} : { already: true })
    }

    if (outcome === 'refunded') {
      if (ours.status !== 'paid') return reply({ ignored: `status-${ours.status}` })
      const changed = await transition('paid', { status: 'cancelled' })
      return reply(changed ? {} : { already: true })
    }

    // `open` (created, action_required o estado desconocido): sin cambios.
    return reply({ ignored: `mp-status-${mpOrder.status ?? 'unknown'}` })
  } catch {
    return NextResponse.json(
      { error: 'No se pudo procesar la notificación' },
      { status: 500, headers: NO_STORE },
    )
  }
}
