'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { GIFT_MESSAGE_MAX } from '@/lib/checkout/gift'
import { RETURNS_POLICY_HREF } from '@/lib/legal-links'

/** "Es un regalo": dedicatoria y paquete sin precios. */
export function GiftSection({
  isGift,
  message,
  onChange,
  disabled,
}: Readonly<{
  isGift: boolean
  message: string
  onChange: (next: { isGift: boolean; message: string }) => void
  disabled?: boolean
}>) {
  return (
    <Card>
      <CardContent className="space-y-3 p-5 sm:p-6">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold sm:min-h-0">
          <input
            type="checkbox"
            checked={isGift}
            disabled={disabled}
            onChange={(e) => onChange({ isGift: e.target.checked, message })}
            className="h-4 w-4 accent-[#B85C33]"
          />
          Es un regalo
        </label>
        {isGift ? (
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">
              Armamos el paquete sin precios. Si querés, escribí una dedicatoria.
            </p>
            <label htmlFor="gift-message" className="sr-only">
              Dedicatoria
            </label>
            <textarea
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              id="gift-message"
              value={message}
              disabled={disabled}
              maxLength={GIFT_MESSAGE_MAX}
              rows={3}
              placeholder="Ej.: ¡Feliz cumple! Con todo cariño."
              onChange={(e) => onChange({ isGift, message: e.target.value })}
            />
            <p className="text-right text-[11px] text-muted-foreground">
              {message.length}/{GIFT_MESSAGE_MAX}
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

/** Aceptación de Términos antes de pagar (Ley 24.240: el modelo de contrato debe estar publicado). */
export function TermsAcceptance({
  accepted,
  onChange,
  disabled,
  invalid,
}: Readonly<{
  accepted: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  invalid?: boolean
}>) {
  return (
    <div className="space-y-1.5">
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={accepted}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? 'terms-error' : undefined}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#B85C33]"
        />
        <span>
          Leí y acepto los{' '}
          <Link href="/terminos" target="_blank" className="underline underline-offset-2">
            Términos y condiciones
          </Link>
          , la{' '}
          <Link href="/privacidad" target="_blank" className="underline underline-offset-2">
            Política de privacidad
          </Link>{' '}
          y la{' '}
          <Link href={RETURNS_POLICY_HREF} target="_blank" className="underline underline-offset-2">
            política de cambios y devoluciones
          </Link>
          .
        </span>
      </label>
      {invalid ? (
        <p id="terms-error" role="alert" className="text-xs font-medium text-destructive">
          Aceptá los Términos para poder pagar.
        </p>
      ) : null}
    </div>
  )
}
