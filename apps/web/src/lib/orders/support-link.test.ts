import { describe, it, expect } from 'vitest'
import { whatsappOrderLink } from './support-link'

describe('whatsappOrderLink', () => {
  it('agrega el número de pedido al texto de wa.me', () => {
    const link = new URL(whatsappOrderLink('https://wa.me/5491158582146', 'RG-2026-00007'))
    expect(link.pathname).toBe('/5491158582146')
    expect(link.searchParams.get('text')).toBe('Hola! Tengo una consulta por mi pedido RG-2026-00007')
  })

  it('no toca enlaces que no son de WhatsApp ni los inválidos', () => {
    expect(whatsappOrderLink('https://example.com/x', 'RG-1')).toBe('https://example.com/x')
    expect(whatsappOrderLink('no es url', 'RG-1')).toBe('no es url')
  })
})
