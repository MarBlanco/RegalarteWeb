import { describe, it, expect } from 'vitest'
import { resolveTracking } from './tracking'

describe('resolveTracking', () => {
  it('sin código no hay seguimiento (aún no se despachó)', () => {
    expect(resolveTracking(null)).toBeNull()
    expect(resolveTracking({ carrier: 'cargo', code: '   ' })).toBeNull()
  })

  it('Correo Argentino: código y página oficial de seguimiento', () => {
    expect(resolveTracking({ carrier: 'correo_argentino', code: ' AB123 ' })).toEqual({
      carrier: 'correo_argentino',
      carrierLabel: 'Correo Argentino',
      code: 'AB123',
      url: 'https://www.correoargentino.com.ar/seguimiento-de-envios',
    })
  })

  it('Cargo: muestra el código sin enlace inventado', () => {
    const t = resolveTracking({ carrier: 'cargo', code: 'C-99' })
    expect(t?.carrierLabel).toBe('Cargo')
    expect(t?.url).toBeNull()
  })

  it('transportista desconocido cae en "other"', () => {
    expect(resolveTracking({ carrier: 'dhl', code: 'X' })?.carrier).toBe('other')
  })
})
