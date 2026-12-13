'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type State = 'idle' | 'sending' | 'done' | 'error'

/** Formulario del botón de arrepentimiento: registra el pedido y confirma en pantalla. */
export function WithdrawalForm() {
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')
  const [reason, setReason] = useState('')
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<State>('idle')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setError('')
    try {
      const res = await fetch('/api/arrepentimiento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, email, reason, website }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (res.ok && data.ok) {
        setState('done')
        return
      }
      setError(data.error ?? 'No pudimos registrar tu pedido.')
      setState('error')
    } catch {
      setError('No pudimos registrar tu pedido. Probá de nuevo.')
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        <p className="font-medium">Registramos tu pedido de arrepentimiento.</p>
        <p className="mt-1">
          Pedido {orderNumber.trim().toUpperCase()} · {email.trim().toLowerCase()}. Te escribimos a ese correo para
          coordinar la devolución.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="wd-order">Número de pedido</Label>
        <Input id="wd-order" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="RG-0001" required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="wd-email">Correo con el que compraste</Label>
        <Input id="wd-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="wd-reason">Motivo (opcional)</Label>
        <textarea
          id="wd-reason"
          rows={3}
          maxLength={1000}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <div aria-hidden="true" className="hidden">
        <label>
          No completar
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      {state === 'error' ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Enviando…' : 'Arrepentirme de mi compra'}
      </Button>
    </form>
  )
}
