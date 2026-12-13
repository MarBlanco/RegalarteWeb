import { RETURNS_POLICY_HREF } from '@/lib/legal-links'
import Link from 'next/link'

/**
 * Sello de compra segura. Solo afirma lo que es cierto hoy: el pago lo procesa Mercado Pago
 * (no pasamos datos de tarjeta por esta tienda) y hay política de cambios publicada.
 */
export function PaymentTrust({ className = '' }: Readonly<{ className?: string }>) {
  return (
    <ul
      aria-label="Compra segura"
      className={`space-y-1.5 text-xs text-[#7A6A5D] ${className}`}
    >
      <li className="flex items-start gap-2">
        <span aria-hidden="true" className="text-[#B85C33]">✓</span>
        Pagás en Mercado Pago: tus datos de tarjeta no pasan por esta tienda.
      </li>
      <li className="flex items-start gap-2">
        <span aria-hidden="true" className="text-[#B85C33]">✓</span>
        Envíos a todo el país con Correo Argentino o Cargo.
      </li>
      <li className="flex items-start gap-2">
        <span aria-hidden="true" className="text-[#B85C33]">✓</span>
        <span>
          Cambios y devoluciones:{' '}
          <Link href={RETURNS_POLICY_HREF} className="underline underline-offset-2 hover:text-[#B85C33]">
            ver política
          </Link>
          .
        </span>
      </li>
    </ul>
  )
}
