'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { readConsent, writeConsent, type Consent } from '@/lib/cookie-consent'

/**
 * Las herramientas de analítica (children) se cargan solo si la persona las aceptó.
 * Mientras no haya decisión se muestra un aviso con dos botones equivalentes.
 */
export function ConsentGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const [consent, setConsent] = useState<Consent | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setConsent(readConsent(window.localStorage))
    setReady(true)
  }, [])

  function choose(value: Consent) {
    writeConsent(window.localStorage, value)
    setConsent(value)
  }

  return (
    <>
      {consent === 'accepted' ? children : null}
      {ready && consent === null ? (
        <div
          role="region"
          aria-label="Aviso de cookies"
          className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-lg border border-[#E5DDD1] bg-[#FFFDF9] p-4 shadow-xl"
        >
          <p className="text-sm text-[#5C4A3D]">
            Usamos herramientas de análisis (cookies) para mejorar la tienda. Podés aceptarlas o seguir solo con las
            necesarias. Más en la{' '}
            <Link href="/privacidad" className="underline underline-offset-2">
              política de privacidad
            </Link>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" size="sm" onClick={() => choose('accepted')}>
              Aceptar
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => choose('rejected')}>
              Solo las necesarias
            </Button>
          </div>
        </div>
      ) : null}
    </>
  )
}
