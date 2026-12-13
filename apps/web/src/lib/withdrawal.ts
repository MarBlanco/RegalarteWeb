const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ORDER_RE = /^[A-Za-z0-9-]{3,40}$/

export interface WithdrawalInput {
  orderNumber: string
  email: string
  reason: string
}

export type WithdrawalParse =
  | { ok: true; value: WithdrawalInput }
  | { ok: false; error: string }

/** Valida el cuerpo del pedido de arrepentimiento (sin tocar la base). */
export function parseWithdrawal(body: unknown): WithdrawalParse {
  const rec = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>
  const orderNumber = typeof rec.orderNumber === 'string' ? rec.orderNumber.trim().toUpperCase() : ''
  const email = typeof rec.email === 'string' ? rec.email.trim().toLowerCase() : ''
  const reason = typeof rec.reason === 'string' ? rec.reason.trim().slice(0, 1000) : ''
  if (!ORDER_RE.test(orderNumber)) return { ok: false, error: 'Ingresá el número de pedido (ej.: RG-0001).' }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Ingresá un correo válido.' }
  }
  return { ok: true, value: { orderNumber, email, reason } }
}
