import { describe, it, expect, beforeEach } from 'vitest'
import { clientIp, rateLimit, resetRateLimits } from './rate-limit'

beforeEach(() => resetRateLimits())

describe('rateLimit', () => {
  const rule = { limit: 3, windowMs: 60_000 }
  it('permite hasta el límite y luego corta con Retry-After', () => {
    expect([1, 2, 3].map((i) => rateLimit('k', rule, 1000 * i).ok)).toEqual([true, true, true])
    const blocked = rateLimit('k', rule, 4000)
    expect(blocked.ok).toBe(false)
    expect(blocked.retryAfter).toBe(57)
  })
  it('vuelve a permitir al pasar la ventana y separa por clave', () => {
    for (let i = 0; i < 3; i++) rateLimit('k', rule, 1000)
    expect(rateLimit('k', rule, 70_000).ok).toBe(true)
    expect(rateLimit('otra', rule, 1000).ok).toBe(true)
  })
})

describe('clientIp', () => {
  it('toma la primera IP reenviada', () => {
    expect(clientIp({ headers: new Headers({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' }) })).toBe('1.2.3.4')
    expect(clientIp({ headers: new Headers() })).toBe('unknown')
  })
})
