import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

vi.mock('payload', () => ({ getPayload: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))

const { getPayload } = await import('payload')

function post(body: unknown) {
  return new Request('http://test/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function mockDb(docs: unknown[] = []) {
  return {
    find: vi.fn().mockResolvedValue({ docs }),
    create: vi.fn().mockResolvedValue({ id: 1 }),
    update: vi.fn().mockResolvedValue({ id: 1 }),
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/newsletter', () => {
  it('400 con cuerpo inválido o correo inválido', async () => {
    for (const body of [{}, { email: 'sin-arroba' }, { email: 'a@b' }, { email: 'x'.repeat(300) + '@a.com' }]) {
      const res = await POST(post(body))
      expect(res.status).toBe(400)
    }
    const bad = await POST(
      new Request('http://test/api/newsletter', { method: 'POST', body: 'no-json' }),
    )
    expect(bad.status).toBe(400)
  })

  it('crea un suscriptor nuevo con el correo normalizado', async () => {
    const db = mockDb()
    vi.mocked(getPayload).mockResolvedValue(db as never)
    const res = await POST(post({ email: '  Ana@Mail.COM ' }))
    expect(res.status).toBe(200)
    expect(db.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'subscribers',
        data: { email: 'ana@mail.com', active: true, source: 'footer' },
        overrideAccess: true,
      }),
    )
  })

  it('correo repetido: responde ok sin crear otro', async () => {
    const db = mockDb([{ id: 7, active: true }])
    vi.mocked(getPayload).mockResolvedValue(db as never)
    const res = await POST(post({ email: 'ana@mail.com' }))
    expect(res.status).toBe(200)
    expect(db.create).not.toHaveBeenCalled()
    expect(db.update).not.toHaveBeenCalled()
  })

  it('reactiva a quien se había dado de baja', async () => {
    const db = mockDb([{ id: 7, active: false }])
    vi.mocked(getPayload).mockResolvedValue(db as never)
    await POST(post({ email: 'ana@mail.com' }))
    expect(db.update).toHaveBeenCalledWith(
      expect.objectContaining({ id: 7, data: { active: true } }),
    )
  })

  it('honeypot con texto: 200 sin guardar nada', async () => {
    const db = mockDb()
    vi.mocked(getPayload).mockResolvedValue(db as never)
    const res = await POST(post({ email: 'ana@mail.com', website: 'http://spam' }))
    expect(res.status).toBe(200)
    expect(db.find).not.toHaveBeenCalled()
    expect(db.create).not.toHaveBeenCalled()
  })

  it('500 si falla la base, sin detalles', async () => {
    vi.mocked(getPayload).mockRejectedValue(new Error('db caída'))
    const res = await POST(post({ email: 'ana@mail.com' }))
    expect(res.status).toBe(500)
    expect(JSON.stringify(await res.json())).not.toContain('db caída')
  })
})
