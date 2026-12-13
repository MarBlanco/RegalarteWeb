import { describe, it, expect } from 'vitest'
import { lowStock } from './low-stock'

describe('lowStock', () => {
  it('avisa de 1 a 5 unidades', () => {
    expect(lowStock(1)).toBe('¡Queda la última unidad!')
    expect(lowStock(3)).toBe('Quedan 3 unidades.')
    expect(lowStock(5)).toBe('Quedan 5 unidades.')
  })
  it('no dice nada sin stock cargado, agotado o con mucho', () => {
    expect(lowStock(null)).toBeNull()
    expect(lowStock(undefined)).toBeNull()
    expect(lowStock(0)).toBeNull()
    expect(lowStock(6)).toBeNull()
    expect(lowStock(Number.NaN)).toBeNull()
  })
})
