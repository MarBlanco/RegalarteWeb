import { describe, it, expect } from 'vitest'
import { legalSectionId, RETURNS_POLICY_HREF } from './legal-links'

describe('legalSectionId', () => {
  it('saca tildes y signos', () => {
    expect(legalSectionId('Envíos y retiro')).toBe('envios-y-retiro')
    expect(legalSectionId('Cambios, devoluciones y arrepentimiento')).toBe(
      'cambios-devoluciones-y-arrepentimiento',
    )
  })

  it('la política de cambios apunta a Términos', () => {
    expect(RETURNS_POLICY_HREF).toBe('/terminos#cambios-devoluciones-y-arrepentimiento')
  })
})
