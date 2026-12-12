'use client'

import Link from 'next/link'
import { useEditMode, useIsAdmin, useIsStaff } from '@/hooks/use-edit-mode'
import { PencilIcon } from './edit-button'

function EyeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function ShieldIcon({ className = 'h-4 w-4' }: Readonly<{ className?: string }>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3Z" />
    </svg>
  )
}

/**
 * Barra lateral de modos (solo staff/admin autenticados). Angosta y pegada al
 * borde izquierdo, con íconos; al pasar el mouse o enfocarla se expande y
 * muestra las etiquetas, superpuesta al contenido (no corre la página).
 * [MODO EDICIÓN] [MODO CLIENTE] reutilizan `viewAsClient`; los clientes y
 * visitantes nunca ven la barra.
 *
 * Solo ADMIN ve además "Administrar" (panel /admin). STAFF no lo ve ni puede
 * entrar: `access.admin` lo restringe a admin en el backend.
 */
export function EditModeBar() {
  const isStaff = useIsStaff()
  const isAdmin = useIsAdmin()
  const viewAsClient = useEditMode((s) => s.viewAsClient)
  const setViewAsClient = useEditMode((s) => s.setViewAsClient)

  if (!isStaff) return null

  const editing = !viewAsClient
  const base =
    'flex h-11 w-full items-center gap-2.5 whitespace-nowrap rounded-full px-3 text-[11px] font-bold uppercase tracking-wider transition-colors'
  const selected = 'bg-[#B85C33] text-white shadow-xs'
  const neutral = 'text-[#5A3A28] hover:bg-[#EFDCC2]'
  // Etiqueta: oculta (ancho 0) hasta que la barra se expande; sigue en el DOM para lectores de pantalla.
  const label =
    'max-w-0 overflow-hidden opacity-0 transition-all duration-200 group-hover/rail:max-w-40 group-hover/rail:opacity-100 group-focus-within/rail:max-w-40 group-focus-within/rail:opacity-100'

  return (
    <nav
      aria-label="Herramientas del equipo"
      className="group/rail fixed bottom-20 left-0 z-[60] flex w-[3.25rem] flex-col gap-1 overflow-hidden rounded-r-2xl border border-l-0 border-[#C9A24B]/60 bg-[#F6E9D8]/95 p-1 text-[#5A3A28] shadow-lg backdrop-blur-sm transition-[width] duration-200 hover:w-48 focus-within:w-48 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
    >
      <div role="group" aria-label="Modo de visualización" className="flex flex-col gap-1">
        <button
          type="button"
          onClick={() => setViewAsClient(false)}
          aria-pressed={editing}
          className={`${base} ${editing ? selected : neutral}`}
        >
          <PencilIcon className="h-4 w-4 shrink-0" />
          <span className={label}>Modo edición</span>
        </button>
        <button
          type="button"
          onClick={() => setViewAsClient(true)}
          aria-pressed={viewAsClient}
          className={`${base} ${viewAsClient ? selected : neutral}`}
        >
          <EyeIcon className="h-4 w-4 shrink-0" />
          <span className={label}>Modo cliente</span>
        </button>
      </div>
      {isAdmin ? (
        <Link
          href="/admin"
          className={`${base} border border-[#B85C33] bg-[#B85C33] text-white hover:bg-[#9E4E2B]`}
        >
          <ShieldIcon className="h-4 w-4 shrink-0" />
          <span className={label}>Administrar</span>
        </Link>
      ) : null}
    </nav>
  )
}
