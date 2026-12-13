'use client'

import { useEffect } from 'react'
import { trackPaidOrder, type PaidOrderItem } from '@/lib/analytics/ga'

/** Emite `purchase` una sola vez por pedido pagado (recargar la página no lo repite). */
export function PurchaseTracker({
  orderNumber,
  items,
  total,
}: Readonly<{ orderNumber: string; items: ReadonlyArray<PaidOrderItem>; total: number }>) {
  useEffect(() => {
    const key = `ga-purchase-${orderNumber}`
    try {
      if (window.sessionStorage.getItem(key)) return
      window.sessionStorage.setItem(key, '1')
    } catch {
      /* sin sessionStorage: se emite igual */
    }
    trackPaidOrder(orderNumber, items, total)
  }, [orderNumber, items, total])
  return null
}
