'use client'

import Link from 'next/link'

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="bg-background">
      <div className="container py-20 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Algo salió mal</h1>
        <p className="mt-2 text-muted-foreground">
          No pudimos cargar esta página. Probá de nuevo o volvé al inicio.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Reintentar
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border px-5 py-2 text-sm font-medium hover:bg-muted"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  )
}
