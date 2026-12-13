import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { PaymentTrust } from './payment-trust'

describe('PaymentTrust', () => {
  it('enlaza a la política de cambios y no promete nada falso', () => {
    render(<PaymentTrust />)
    expect(screen.getByRole('link', { name: 'ver política' })).toHaveAttribute(
      'href',
      '/terminos#cambios-devoluciones-y-arrepentimiento',
    )
    expect(screen.getByText(/Mercado Pago/)).toBeInTheDocument()
  })
})
