import { describe, it, expect, vi } from 'vitest'
import { becamePaid, decrementStock, unitsByProduct } from './stock'

describe('unitsByProduct', () => {
  it('suma líneas repetidas y acepta producto como id u objeto', () => {
    const out = unitsByProduct([
      { product: 4, quantity: 2 },
      { product: { id: 4 }, quantity: 1 },
      { product: '7', quantity: 3 },
    ])
    expect([...out]).toEqual([[4, 3], [7, 3]])
  })
  it('ignora cantidades o productos inválidos', () => {
    expect(unitsByProduct([{ product: 0, quantity: 1 }, { product: 2, quantity: 0 }, { product: 'x', quantity: 1 }, { product: 3 }]).size).toBe(0)
    expect(unitsByProduct(null).size).toBe(0)
  })
})

describe('becamePaid', () => {
  it('solo en el cambio real a paid', () => {
    expect(becamePaid('pending', 'paid')).toBe(true)
    expect(becamePaid(undefined, 'paid')).toBe(true)
    expect(becamePaid('paid', 'paid')).toBe(false)
    expect(becamePaid('pending', 'cancelled')).toBe(false)
    expect(becamePaid('paid', 'fulfilled')).toBe(false)
  })
})

describe('decrementStock', () => {
  it('descuenta una vez por producto', async () => {
    const run = vi.fn().mockResolvedValue(undefined)
    const res = await decrementStock(run, [{ product: 4, quantity: 2 }, { product: 4, quantity: 1 }, { product: 9, quantity: 1 }])
    expect(run.mock.calls).toEqual([[4, 3], [9, 1]])
    expect(res).toEqual({ applied: 2, failed: [] })
  })
  it('un producto que falla no frena a los demás y se informa', async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error('db')).mockResolvedValue(undefined)
    const res = await decrementStock(run, [{ product: 4, quantity: 1 }, { product: 9, quantity: 1 }])
    expect(res).toEqual({ applied: 1, failed: [4] })
  })
})
