import { describe, it, expect } from 'vitest'
import { CONSENT_KEY, readConsent, writeConsent } from './cookie-consent'

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial }
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v), data }
}

describe('cookie-consent', () => {
  it('sin decisión devuelve null y valores raros también', () => {
    expect(readConsent(memory())).toBeNull()
    expect(readConsent(memory({ [CONSENT_KEY]: 'tal vez' }))).toBeNull()
    expect(readConsent(null)).toBeNull()
  })
  it('guarda y lee la decisión', () => {
    const m = memory()
    writeConsent(m, 'accepted')
    expect(readConsent(m)).toBe('accepted')
  })
})
