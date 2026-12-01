'use client'

import { useState, type SyntheticEvent } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type Status = 'idle' | 'sending' | 'done' | 'error'

function ArrowRightIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

/** Formulario del newsletter: guarda el correo en `/api/newsletter`. */
export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot: las personas no lo ven
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')

  async function onSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    setMessage('')
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null
      if (res.ok && data?.ok) {
        setStatus('done')
        setEmail('')
        return
      }
      setStatus('error')
      setMessage(data?.error ?? 'No pudimos suscribirte. Intentá de nuevo.')
    } catch {
      setStatus('error')
      setMessage('Sin conexión. Intentá de nuevo.')
    }
  }

  if (status === 'done') {
    return (
      <p role="status" className="mt-5 text-sm font-medium text-[#38271D]">
        ¡Gracias por suscribirte! Pronto vas a recibir nuestras novedades.
      </p>
    )
  }

  return (
    <>
      <form className="mt-5 flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={onSubmit} noValidate>
        <div className="flex-1">
          <label htmlFor="newsletter-email" className="sr-only">
            Tu email
          </label>
          <Input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            placeholder="Ingresá tu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-11 rounded-lg border bg-background px-4 text-sm"
          />
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
          />
        </div>
        <Button
          type="submit"
          aria-label="Suscribirse"
          disabled={status === 'sending'}
          className="h-11 px-7 bg-[#B85C33] text-white font-medium text-sm whitespace-nowrap hover:bg-[#9E4E2B]"
        >
          <ArrowRightIcon />
        </Button>
      </form>
      {status === 'error' && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {message}
        </p>
      )}
      <p className="mt-3 text-xs text-[#9A8A7A]">
        Al suscribirte aceptás recibir novedades. Podés darte de baja cuando quieras. Más en nuestra{' '}
        <Link href="/privacidad" className="underline">
          política de privacidad
        </Link>
        .
      </p>
    </>
  )
}
