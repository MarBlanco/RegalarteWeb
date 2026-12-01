import { describe, it, expect, vi } from 'vitest'
import { protectAdminChange, protectAdminDelete } from './admin-protection'

vi.mock('payload', () => ({
  APIError: class APIError extends Error {
    status: number
    constructor(message: string, status = 500) {
      super(message)
      this.status = status
    }
  },
}))

const OWNER = { id: 1, role: 'admin' }
const OTHER_ADMIN = { id: 5, role: 'admin' }
const STAFF = { id: 2, role: 'staff' }

function makeReq(actor: unknown, docs: Record<number, unknown> = {}) {
  return {
    user: actor,
    payload: {
      find: vi.fn().mockResolvedValue({ docs: [OWNER] }),
      findByID: vi.fn(({ id }: { id: number }) =>
        docs[id] ? Promise.resolve(docs[id]) : Promise.reject(new Error('no')),
      ),
    },
  } as never
}

type ChangeArgs = Parameters<typeof protectAdminChange>[0]
const change = (args: Record<string, unknown>) =>
  protectAdminChange(args as unknown as ChangeArgs)
type DeleteArgs = Parameters<typeof protectAdminDelete>[0]
const del = (args: Record<string, unknown>) =>
  protectAdminDelete(args as unknown as DeleteArgs)

describe('protectAdminChange', () => {
  it('sin usuario (seed/script interno) no bloquea', async () => {
    const data = { role: 'admin' }
    await expect(
      change({ data, originalDoc: undefined, operation: 'create', req: makeReq(null) }),
    ).resolves.toBe(data)
  })

  it('un admin que no es titular no puede crear admins', async () => {
    await expect(
      change({
        data: { role: 'admin' },
        originalDoc: STAFF,
        operation: 'update',
        req: makeReq(OTHER_ADMIN),
      }),
    ).rejects.toThrow('Solo el titular puede crear administradores')
  })

  it('el titular sí puede promover a admin', async () => {
    const data = { role: 'admin' }
    await expect(
      change({ data, originalDoc: STAFF, operation: 'update', req: makeReq(OWNER) }),
    ).resolves.toBe(data)
  })

  it('un admin no titular no edita a otro admin', async () => {
    await expect(
      change({
        data: { name: 'x' },
        originalDoc: OWNER,
        operation: 'update',
        req: makeReq(OTHER_ADMIN),
      }),
    ).rejects.toThrow('Solo el titular puede modificar a otro administrador')
  })

  it('un admin no titular edita su propio perfil pero no se quita el rol', async () => {
    const own = { name: 'nuevo' }
    await expect(
      change({ data: own, originalDoc: OTHER_ADMIN, operation: 'update', req: makeReq(OTHER_ADMIN) }),
    ).resolves.toBe(own)
    await expect(
      change({
        data: { role: 'staff' },
        originalDoc: OTHER_ADMIN,
        operation: 'update',
        req: makeReq(OTHER_ADMIN),
      }),
    ).rejects.toThrow('No podés quitarte el rol')
  })

  it('al titular no se le quita el rol admin, ni él mismo', async () => {
    await expect(
      change({
        data: { role: 'retail' },
        originalDoc: OWNER,
        operation: 'update',
        req: makeReq(OWNER),
      }),
    ).rejects.toThrow('El titular no puede dejar de ser admin')
  })

  it('staff editando a un cliente no pasa por la protección', async () => {
    const data = { name: 'x' }
    await expect(
      change({
        data,
        originalDoc: { id: 9, role: 'retail' },
        operation: 'update',
        req: makeReq(STAFF),
      }),
    ).resolves.toBe(data)
  })
})

describe('protectAdminDelete', () => {
  it('sin usuario no bloquea', async () => {
    await expect(del({ id: 1, req: makeReq(null) })).resolves.toBeUndefined()
  })

  it('no elimina al titular, ni siendo el titular', async () => {
    await expect(
      del({ id: 1, req: makeReq(OWNER, { 1: OWNER }) }),
    ).rejects.toThrow('El titular no se puede eliminar')
    await expect(
      del({ id: 1, req: makeReq(OTHER_ADMIN, { 1: OWNER }) }),
    ).rejects.toThrow('El titular no se puede eliminar')
  })

  it('un admin no titular no elimina a otro admin ni a sí mismo', async () => {
    const another = { id: 6, role: 'admin' }
    await expect(
      del({ id: 6, req: makeReq(OTHER_ADMIN, { 6: another }) }),
    ).rejects.toThrow('Solo el titular puede eliminar administradores')
    await expect(
      del({ id: 5, req: makeReq(OTHER_ADMIN, { 5: OTHER_ADMIN }) }),
    ).rejects.toThrow('Solo el titular puede eliminar administradores')
  })

  it('el titular elimina a otro admin', async () => {
    await expect(
      del({ id: 5, req: makeReq(OWNER, { 5: OTHER_ADMIN }) }),
    ).resolves.toBeUndefined()
  })

  it('eliminar un cliente no pasa por la protección', async () => {
    await expect(
      del({ id: 9, req: makeReq(OTHER_ADMIN, { 9: { id: 9, role: 'retail' } }) }),
    ).resolves.toBeUndefined()
  })
})
