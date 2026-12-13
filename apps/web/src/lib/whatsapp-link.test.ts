import { describe, it, expect } from 'vitest'
import { whatsappLink } from './whatsapp-link'

describe('whatsappLink', () => {
  it('agrega el mensaje a un enlace de wa.me', () => {
    const url = new URL(whatsappLink('https://wa.me/5491158582146', 'Hola! Quiero consultar'))
    expect(url.pathname).toBe('/5491158582146')
    expect(url.searchParams.get('text')).toBe('Hola! Quiero consultar')
  })

  it('no toca otros destinos ni valores inválidos', () => {
    expect(whatsappLink('https://example.com/a', 'x')).toBe('https://example.com/a')
    expect(whatsappLink('no es url', 'x')).toBe('no es url')
  })
})
