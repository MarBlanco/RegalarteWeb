import { describe, it, expect } from 'vitest'
import { applyGift, giftLine, isGiftNote, GIFT_MESSAGE_MAX } from './gift'

const values = { notes: { message: '' } }

describe('gift', () => {
  it('sin regalo no cambia nada', () => {
    expect(applyGift(values, { isGift: false, message: 'hola' })).toBe(values)
  })

  it('agrega la línea con la dedicatoria al final y conserva la nota', () => {
    const out = applyGift({ notes: { message: 'RETIRO EN LOCAL' } }, { isGift: true, message: '  Feliz cumple  ' })
    expect(out.notes.message).toBe(
      'RETIRO EN LOCAL\nREGALO: sin precios en el paquete. Dedicatoria: Feliz cumple',
    )
    expect(out.notes.message.startsWith('RETIRO EN LOCAL')).toBe(true)
  })

  it('regalo sin dedicatoria', () => {
    expect(giftLine({ isGift: true, message: '' })).toBe('REGALO: sin precios en el paquete.')
  })

  it('recorta la dedicatoria al máximo', () => {
    const line = giftLine({ isGift: true, message: 'a'.repeat(GIFT_MESSAGE_MAX + 50) }) ?? ''
    expect(line.endsWith('a'.repeat(GIFT_MESSAGE_MAX))).toBe(true)
    expect(line.endsWith('a'.repeat(GIFT_MESSAGE_MAX + 1))).toBe(false)
  })

  it('detecta una nota de regalo', () => {
    expect(isGiftNote('x\nREGALO: sin precios en el paquete.')).toBe(true)
    expect(isGiftNote('sin regalo')).toBe(false)
  })
})
