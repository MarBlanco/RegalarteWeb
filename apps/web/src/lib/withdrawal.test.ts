import { describe, it, expect } from 'vitest'
import { parseWithdrawal } from './withdrawal'

describe('parseWithdrawal', () => {
  it('normaliza pedido y correo', () => {
    expect(parseWithdrawal({ orderNumber: ' rg-0001 ', email: ' ANA@Mail.com ', reason: ' no me gustó ' })).toEqual({
      ok: true,
      value: { orderNumber: 'RG-0001', email: 'ana@mail.com', reason: 'no me gustó' },
    })
  })
  it('rechaza pedido o correo inválidos', () => {
    expect(parseWithdrawal({ orderNumber: '', email: 'a@b.co' }).ok).toBe(false)
    expect(parseWithdrawal({ orderNumber: 'RG-1', email: 'mal' }).ok).toBe(false)
    expect(parseWithdrawal(null).ok).toBe(false)
  })
})
