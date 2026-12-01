/**
 * Mercado Pago — validación de webhooks y de órdenes para el pase a paid.
 *
 * SERVER-ONLY (node:crypto). Esquema oficial de firma:
 * - headers `x-signature: ts=<ts>,v1=<hash>` y `x-request-id: <uuid>`
 * - query `data.id=<resource-id>`
 * - manifiesto `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`
 * - HMAC-SHA256 con el secret del dashboard, comparación timing-safe.
 */

import { createHmac, timingSafeEqual } from 'node:crypto'
import type { MpOrder } from './client'

export { mapMpStatus } from './orders'

export interface WebhookParts {
  xSignature: string | null
  xRequestId: string | null
  dataId: string | null
  type: string | null
}

export function parseSignature(
  xSignature: string | null,
): { ts: string; v1: string } | null {
  if (!xSignature) return null
  const ts = xSignature.match(/(?:^|,\s*)ts=([^,]+)/)?.[1]?.trim()
  const v1 = xSignature.match(/(?:^|,\s*)v1=([^,]+)/)?.[1]?.trim()
  if (!ts || !v1) return null
  return { ts, v1 }
}

/** Manifiesto firmado según documentación oficial. */
export function buildManifest(
  dataId: string,
  xRequestId: string,
  ts: string,
): string {
  return `id:${dataId};request-id:${xRequestId};ts:${ts};`
}

/** Tolerancia máxima entre el `ts` firmado y la hora actual (anti-replay). */
export const WEBHOOK_TOLERANCE_MS = 5 * 60 * 1000

function hmacMatches(manifest: string, v1: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(manifest).digest('hex')
  const a = Buffer.from(expected, 'utf8')
  const b = Buffer.from(v1, 'utf8')
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

/** `ts` de MP: milisegundos (o segundos en esquemas viejos). */
function tsToMs(ts: string): number | null {
  const n = Number(ts)
  if (!Number.isFinite(n) || n <= 0) return null
  return n < 1e11 ? n * 1000 : n
}

/**
 * true solo si la firma HMAC coincide y el `ts` está dentro de la
 * ventana de tolerancia. La documentación de MP pide firmar el `data.id`
 * en minúsculas cuando es alfanumérico: se aceptan ambas formas.
 */
export function verifyWebhookSignature(
  parts: Pick<WebhookParts, 'xSignature' | 'xRequestId' | 'dataId'>,
  secret: string,
  opts: { nowMs?: number; toleranceMs?: number } = {},
): boolean {
  if (!secret) return false
  const parsed = parseSignature(parts.xSignature)
  if (!parsed || !parts.xRequestId || !parts.dataId) return false
  const tsMs = tsToMs(parsed.ts)
  if (tsMs === null) return false
  const now = opts.nowMs ?? Date.now()
  const tolerance = opts.toleranceMs ?? WEBHOOK_TOLERANCE_MS
  if (Math.abs(now - tsMs) > tolerance) return false
  const candidates = new Set([parts.dataId, parts.dataId.toLowerCase()])
  for (const id of candidates) {
    if (hmacMatches(buildManifest(id, parts.xRequestId, parsed.ts), parsed.v1, secret)) {
      return true
    }
  }
  return false
}

export type MpOutcome = 'paid' | 'rejected' | 'cancelled' | 'refunded' | 'open'

/**
 * Resultado de negocio de una Order de MP. Estados desconocidos son
 * `open`: nunca aprueban ni cierran un pedido por sí solos.
 */
export function mpOutcome(status: string | undefined): MpOutcome {
  switch (status) {
    case 'processed':
      return 'paid'
    case 'failed':
      return 'rejected'
    case 'canceled':
    case 'cancelled':
    case 'expired':
      return 'cancelled'
    case 'refunded':
      return 'refunded'
    default:
      return 'open'
  }
}

export interface PaidValidation {
  ok: boolean
  /** Motivo legible para logs (nunca se expone tal cual al cliente). */
  reason: string
}

function toNumber(value: unknown): number | null {
  const n = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN
  return Number.isFinite(n) ? n : null
}

/**
 * Reglas mínimas para permitir pending → paid:
 * - es la orden correcta (id presente)
 * - external_reference coincide con nuestro orderNumber
 * - status `processed` (todas las transacciones procesadas)
 * - currency ARS
 * - total_amount de MP == nuestro total
 * - total_paid_amount >= total_amount
 */
export function validateMpOrderForPaid(
  mpOrder: MpOrder,
  expected: { orderNumber: string; total: number },
): PaidValidation {
  if (!mpOrder || typeof mpOrder.id !== 'string' || !mpOrder.id) {
    return { ok: false, reason: 'mp-order-sin-id' }
  }
  if (mpOrder.external_reference !== expected.orderNumber) {
    return { ok: false, reason: 'external-reference-mismatch' }
  }
  if (mpOrder.status !== 'processed') {
    return { ok: false, reason: `mp-status-${mpOrder.status ?? 'unknown'}` }
  }
  if (mpOrder.currency !== 'ARS') {
    return { ok: false, reason: `currency-${mpOrder.currency ?? 'unknown'}` }
  }
  const mpTotal = toNumber(mpOrder.total_amount)
  const mpPaid = toNumber(mpOrder.total_paid_amount)
  if (mpTotal === null || mpTotal !== expected.total) {
    return { ok: false, reason: 'monto-mismatch' }
  }
  if (mpPaid === null || mpPaid < mpTotal) {
    return { ok: false, reason: 'no-acreditado' }
  }
  return { ok: true, reason: 'ok' }
}
