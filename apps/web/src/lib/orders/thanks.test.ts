import { describe, it, expect } from 'vitest'
import { toNextStepsOrder } from './thanks'

const base = {
  orderNumber: 'RG-1',
  status: 'paid' as const,
  total: 1000,
}

describe('toNextStepsOrder', () => {
  it('un retiro en local se reconoce por la marca de las observaciones', () => {
    expect(toNextStepsOrder({ ...base, notes: { message: 'RETIRO EN LOCAL — a la tarde' } }).pickup).toBe(true)
    expect(toNextStepsOrder({ ...base, notes: { message: 'tocar timbre' } }).pickup).toBe(false)
    expect(toNextStepsOrder(base).pickup).toBe(false)
  })

  it('completa con vacío la dirección parcial y pasa el seguimiento', () => {
    const out = toNextStepsOrder({
      ...base,
      address: { city: 'Colón' },
      tracking: { carrier: 'cargo', code: 'C1' },
    })
    expect(out.address).toEqual({ province: '', city: 'Colón', street: '', postalCode: '' })
    expect(out.tracking).toEqual({ carrier: 'cargo', code: 'C1' })
  })
})
