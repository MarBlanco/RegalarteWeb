import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'

const trackPaidOrder = vi.fn()
vi.mock('@/lib/analytics/ga', () => ({ trackPaidOrder: (...a: unknown[]) => trackPaidOrder(...a) }))

import { PurchaseTracker } from './purchase-tracker'

beforeEach(() => {
  trackPaidOrder.mockReset()
  const data: Record<string, string> = {}
  Object.defineProperty(window, 'sessionStorage', {
    configurable: true,
    value: { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v) },
  })
})

const items = [{ productId: 4, name: 'Vela', unitPrice: 1000, quantity: 2 }]

describe('PurchaseTracker', () => {
  it('emite purchase una sola vez por pedido', () => {
    const { unmount } = render(<PurchaseTracker orderNumber="RG-1" items={items} total={2000} />)
    unmount()
    render(<PurchaseTracker orderNumber="RG-1" items={items} total={2000} />)
    expect(trackPaidOrder).toHaveBeenCalledTimes(1)
    expect(trackPaidOrder).toHaveBeenCalledWith('RG-1', items, 2000)
  })
})
