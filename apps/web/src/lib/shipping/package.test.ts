import { describe, it, expect } from 'vitest'
import { quoteShippingCost, summarizePackage } from './package'

const vela = { weightGrams: 300, lengthCm: 8, widthCm: 8, heightCm: 10 }

describe('summarizePackage', () => {
  it('suma peso y volumen por cantidad', () => {
    const out = summarizePackage([{ quantity: 2, shippingPackage: vela }])
    expect(out).toEqual({ weightGrams: 600, volumeCm3: 1280, complete: true })
  })

  it('con un producto sin paquete cargado el resumen queda incompleto', () => {
    const out = summarizePackage([
      { quantity: 1, shippingPackage: vela },
      { quantity: 1, shippingPackage: null },
    ])
    expect(out.complete).toBe(false)
    expect(out.weightGrams).toBe(300)
  })

  it('sin líneas no hay paquete', () => {
    expect(summarizePackage([]).complete).toBe(false)
  })

  it('ignora valores inválidos', () => {
    const out = summarizePackage([
      { quantity: 1, shippingPackage: { weightGrams: -5, lengthCm: Number.NaN, widthCm: 2, heightCm: 2 } },
    ])
    expect(out).toEqual({ weightGrams: 0, volumeCm3: 0, complete: false })
  })
})

describe('quoteShippingCost', () => {
  it('es 0 hasta que se definan las tarifas', () => {
    expect(quoteShippingCost(summarizePackage([{ quantity: 3, shippingPackage: vela }]))).toBe(0)
  })
})
