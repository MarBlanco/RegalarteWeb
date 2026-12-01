/**
 * Protección de cuentas admin (hooks de la colección `users`).
 *
 * El "titular" es el primer admin creado. Reglas (solo para operaciones
 * hechas por un usuario autenticado; seeds y scripts internos sin
 * `req.user` no se bloquean):
 *
 *  - Al titular no se lo puede eliminar ni quitar el rol admin desde la app.
 *  - Solo el titular elimina a otros admins.
 *  - Solo el titular crea admins (promueve a otro usuario).
 *  - Un admin que no es titular puede editar su propio perfil, pero no
 *    el de otro admin ni quitarse su propio rol.
 *
 * Los errores son `APIError` de Payload (HTTP 403) con mensaje en español.
 */

import { APIError } from 'payload'
import type {
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  PayloadRequest,
} from 'payload'

type Actor = { id?: string | number; role?: string } | null | undefined

function forbidden(message: string): never {
  throw new APIError(message, 403)
}

/** ID (string) del admin más antiguo, o null si no hay ninguno. */
async function ownerId(req: PayloadRequest): Promise<string | null> {
  const res = await req.payload.find({
    collection: 'users',
    where: { role: { equals: 'admin' } },
    sort: 'createdAt',
    limit: 1,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  } as never)
  const id = (res.docs[0] as { id?: string | number } | undefined)?.id
  return id === undefined || id === null ? null : String(id)
}

export const protectAdminChange: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  operation,
  req,
}) => {
  const actor = req.user as Actor
  if (!actor) return data

  const nextRole = (data as { role?: string } | undefined)?.role
  const prev = originalDoc as { id?: string | number; role?: string } | undefined
  const promoting = nextRole === 'admin' && prev?.role !== 'admin'
  const editingAdmin = operation === 'update' && prev?.role === 'admin'
  if (!promoting && !editingAdmin) return data

  const owner = await ownerId(req)
  const actorIsOwner = owner !== null && String(actor.id) === owner
  const targetIsOwner =
    editingAdmin && owner !== null && String(prev?.id) === owner

  if (targetIsOwner && nextRole !== undefined && nextRole !== 'admin') {
    forbidden('El titular no puede dejar de ser admin desde la app.')
  }
  if (actorIsOwner) return data

  if (promoting) forbidden('Solo el titular puede crear administradores.')
  if (editingAdmin && String(prev?.id) !== String(actor.id)) {
    forbidden('Solo el titular puede modificar a otro administrador.')
  }
  if (editingAdmin && nextRole !== undefined && nextRole !== 'admin') {
    forbidden('No podés quitarte el rol de administrador.')
  }
  return data
}

export const protectAdminDelete: CollectionBeforeDeleteHook = async ({
  id,
  req,
}) => {
  const actor = req.user as Actor
  if (!actor) return

  const target = (await req.payload
    .findByID({ collection: 'users', id, depth: 0, overrideAccess: true } as never)
    .catch(() => null)) as { id?: string | number; role?: string } | null
  if (!target || target.role !== 'admin') return

  const owner = await ownerId(req)
  if (owner !== null && String(target.id) === owner) {
    forbidden('El titular no se puede eliminar desde la app.')
  }
  if (owner === null || String(actor.id) !== owner) {
    forbidden('Solo el titular puede eliminar administradores.')
  }
}
