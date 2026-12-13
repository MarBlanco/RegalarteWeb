import type { Metadata } from 'next'
import Link from 'next/link'
import { WithdrawalForm } from '@/components/legal/withdrawal-form'

export const metadata: Metadata = {
  title: 'Botón de arrepentimiento',
  description: 'Revocá tu compra dentro de los 10 días corridos, sin costo.',
  alternates: { canonical: '/arrepentimiento' },
}

export default function ArrepentimientoPage() {
  return (
    <div className="bg-[#FDFBF7]">
      <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 lg:py-12">
        <h1 className="font-serif text-3xl text-[#38271D]">Botón de arrepentimiento</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#5C4A3D]">
          Según el artículo 34 de la Ley 24.240 de Defensa del Consumidor, podés revocar tu compra dentro de los
          diez (10) días corridos desde que recibís el producto o se celebra el contrato, lo último que ocurra. No
          tiene costo para vos y el producto debe estar sin uso y en su empaque original. Los gastos de devolución
          corren por nuestra cuenta.
        </p>
        <div className="mt-6">
          <WithdrawalForm />
        </div>
        <p className="mt-6 text-xs text-[#7A6A5D]">
          Más información en nuestros{' '}
          <Link href="/terminos#cambios-devoluciones-y-arrepentimiento" className="underline underline-offset-2">
            Términos y condiciones
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
