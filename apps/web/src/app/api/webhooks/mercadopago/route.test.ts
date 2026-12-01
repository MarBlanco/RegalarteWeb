import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createHmac } from 'node:crypto'
import { POST } from './route'

vi.mock('payload', () => ({
  getPayload: vi.fn(),
}))

vi.mock('@payload-config', () => ({
  default: {},
}))

const { getPayload } = await import('payload')

const SECRET = 'wh-secret'
const savedEnv: Record<string, string | undefined> = {}

function setEnv() {
  for (const k of ['MERCADOPAGO_ACCESS_TOKEN', 'MERCADOPAGO_WEBHOOK_SECRET'] as const) {
    savedEnv[k] = process.env[k]
  }
  process.env.MERCADOPAGO_ACCESS_TOKEN = 'APP_USR-test'
  process.env.MERCADOPAGO_WEBHOOK_SECRET = SECRET
}

function restoreEnv() {
  for (const k of ['MERCADOPAGO_ACCESS_TOKEN', 'MERCADOPAGO_WEBHOOK_SECRET'] as const) {
    if (savedEnv[k] === undefined) delete process.env[k]
    else process.env[k] = savedEnv[k]
  }
}

function signHeaders(dataId: string, requestId = 'req-1', ts = String(Date.now())) {
  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`
  const v1 = createHmac('sha256', SECRET).update(manifest).digest('hex')
  return {
    'x-signature': `ts=${ts},v1=${v1}`,
    'x-request-id': requestId,
  }
}

function webhookRequest(
  dataId: string,
  type: string,
  headers?: Record<string, string>,
) {
  return new Request(
    `http://test/api/webhooks/mercadopago?data.id=${dataId}&type=${type}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(headers ?? signHeaders(dataId)),
      },
      body: JSON.stringify({ data: { id: dataId }, type }),
    },
  )
}

const MP_PAID = {
  id: 'ORDMP1',
  status: 'processed',
  external_reference: 'RG-2026-AAAAAA',
  total_amount: '47900',
  total_paid_amount: '47900',
  currency: 'ARS',
}

const OUR_PENDING = {
  id: 10,
  orderNumber: 'RG-2026-AAAAAA',
  status: 'pending',
  total: 47900,
}

function mockPayloadDb(ours: unknown) {
  return {
    find: vi.fn().mockResolvedValue({ docs: ours ? [ours] : [] }),
    update: vi.fn().mockResolvedValue({ docs: [{ id: 10 }] }),
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  restoreEnv()
})

describe('webhook — firma y tópico', () => {
  it('ts vencido (replay de un webhook capturado) → 401', async () => {
    setEnv()
    const old = String(Date.now() - 10 * 60 * 1000)
    const res = await POST(
      webhookRequest('ORDMP1', 'order', signHeaders('ORDMP1', 'req-1', old)),
    )
    expect(res.status).toBe(401)
    restoreEnv()
  })

  it('firma inválida → 401', async () => {
    setEnv()
    const res = await POST(
      webhookRequest('ORDMP1', 'order', {
        'x-signature': 'ts=1,v1=mala',
        'x-request-id': 'req-1',
      }),
    )
    expect(res.status).toBe(401)
    restoreEnv()
  })

  it('tópico no-order se ignora con 200', async () => {
    setEnv()
    const res = await POST(webhookRequest('X1', 'payment'))
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ ok: true })
    restoreEnv()
  })
})

describe('webhook — pase a paid', () => {
  it('validación completa marca paid una sola vez', async () => {
    setEnv()
    const db = mockPayloadDb(OUR_PENDING)
    vi.mocked(getPayload).mockResolvedValue(db as never)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        json: () => Promise.resolve(MP_PAID),
      }),
    )
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'orders',
        where: { id: { equals: 10 }, status: { equals: 'pending' } },
        data: {
          status: 'paid',
          paymentProvider: 'mercadopago',
          paymentExternalId: 'ORDMP1',
        },
      }),
    )
    restoreEnv()
  })

  it('ya paid → no-op idempotente', async () => {
    setEnv()
    const db = mockPayloadDb({ ...OUR_PENDING, status: 'paid' })
    vi.mocked(getPayload).mockResolvedValue(db as never)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        json: () => Promise.resolve(MP_PAID),
      }),
    )
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).not.toHaveBeenCalled()
    restoreEnv()
  })

  it('monto distinto no marca paid', async () => {
    setEnv()
    const db = mockPayloadDb(OUR_PENDING)
    vi.mocked(getPayload).mockResolvedValue(db as never)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        json: () => Promise.resolve({ ...MP_PAID, total_amount: '100' }),
      }),
    )
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).not.toHaveBeenCalled()
    restoreEnv()
  })

  it('referencia desconocida no marca nada', async () => {
    setEnv()
    const db = mockPayloadDb(null)
    vi.mocked(getPayload).mockResolvedValue(db as never)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        json: () => Promise.resolve(MP_PAID),
      }),
    )
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).not.toHaveBeenCalled()
    restoreEnv()
  })
})

function stubMp(order: Record<string, unknown>) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ status: 200, json: () => Promise.resolve(order) }),
  )
}

describe('webhook — estados terminales', () => {
  it('failed sobre la orden de MP vigente → rejected', async () => {
    setEnv()
    const db = mockPayloadDb({ ...OUR_PENDING, paymentExternalId: 'ORDMP1' })
    vi.mocked(getPayload).mockResolvedValue(db as never)
    stubMp({ ...MP_PAID, status: 'failed' })
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { equals: 10 }, status: { equals: 'pending' } },
        data: { status: 'rejected' },
      }),
    )
    restoreEnv()
  })

  it('expired vigente → cancelled', async () => {
    setEnv()
    const db = mockPayloadDb({ ...OUR_PENDING, paymentExternalId: 'ORDMP1' })
    vi.mocked(getPayload).mockResolvedValue(db as never)
    stubMp({ ...MP_PAID, status: 'expired' })
    await POST(webhookRequest('ORDMP1', 'order'))
    expect(db.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: 'cancelled' } }),
    )
    restoreEnv()
  })

  it('expired de una orden de MP anterior no anula el intento nuevo', async () => {
    setEnv()
    const db = mockPayloadDb({ ...OUR_PENDING, paymentExternalId: 'ORDMP2' })
    vi.mocked(getPayload).mockResolvedValue(db as never)
    stubMp({ ...MP_PAID, status: 'expired' })
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).not.toHaveBeenCalled()
    restoreEnv()
  })

  it('refunded sobre pedido paid → cancelled', async () => {
    setEnv()
    const db = mockPayloadDb({ ...OUR_PENDING, status: 'paid' })
    vi.mocked(getPayload).mockResolvedValue(db as never)
    stubMp({ ...MP_PAID, status: 'refunded' })
    await POST(webhookRequest('ORDMP1', 'order'))
    expect(db.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { equals: 10 }, status: { equals: 'paid' } },
        data: { status: 'cancelled' },
      }),
    )
    restoreEnv()
  })

  it('un estado terminal no retrocede: rejected no vuelve a paid', async () => {
    setEnv()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const db = mockPayloadDb({ ...OUR_PENDING, status: 'rejected' })
    vi.mocked(getPayload).mockResolvedValue(db as never)
    stubMp(MP_PAID)
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).not.toHaveBeenCalled()
    // Pago acreditado sobre pedido cerrado: queda registrado para conciliar.
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
    restoreEnv()
  })

  it('webhook duplicado simultáneo: la segunda actualización no cambia nada', async () => {
    setEnv()
    const db = mockPayloadDb(OUR_PENDING)
    db.update.mockResolvedValue({ docs: [] })
    vi.mocked(getPayload).mockResolvedValue(db as never)
    stubMp(MP_PAID)
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ already: true })
    restoreEnv()
  })

  it('estado desconocido de MP no cambia el pedido', async () => {
    setEnv()
    const db = mockPayloadDb(OUR_PENDING)
    vi.mocked(getPayload).mockResolvedValue(db as never)
    stubMp({ ...MP_PAID, status: 'estado_nuevo' })
    const res = await POST(webhookRequest('ORDMP1', 'order'))
    expect(res.status).toBe(200)
    expect(db.update).not.toHaveBeenCalled()
    restoreEnv()
  })
})
