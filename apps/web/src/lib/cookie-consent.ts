/** Consentimiento de analítica (GA, Clarity, PostHog). Se guarda en el navegador de cada persona. */
export const CONSENT_KEY = 'solistica-analytics-consent'
export type Consent = 'accepted' | 'rejected'

export function readConsent(storage: Pick<Storage, 'getItem'> | null): Consent | null {
  try {
    const value = storage?.getItem(CONSENT_KEY)
    return value === 'accepted' || value === 'rejected' ? value : null
  } catch {
    return null
  }
}

export function writeConsent(storage: Pick<Storage, 'setItem'> | null, value: Consent): void {
  try {
    storage?.setItem(CONSENT_KEY, value)
  } catch {
    /* sin almacenamiento: la elección vale solo para esta visita */
  }
}
