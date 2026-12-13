import { isPickupNote } from '@/lib/checkout/delivery'
import type { NextStepsOrder } from '@/components/checkout/order-next-steps'
import type { OrderStatus } from './transitions'

/** Campos del pedido (Payload, depth 0) que usa la página de gracias. */
export interface ThanksOrderDoc {
  orderNumber: string
  status: OrderStatus
  total: number
  customer?: { firstName?: string | null } | null
  address?: {
    province?: string | null
    city?: string | null
    street?: string | null
    postalCode?: string | null
  } | null
  notes?: { message?: string | null } | null
  tracking?: { carrier?: string | null; code?: string | null } | null
}

export function toNextStepsOrder(doc: ThanksOrderDoc): NextStepsOrder {
  return {
    orderNumber: doc.orderNumber,
    status: doc.status,
    pickup: isPickupNote(doc.notes?.message),
    address: doc.address
      ? {
          province: doc.address.province ?? '',
          city: doc.address.city ?? '',
          street: doc.address.street ?? '',
          postalCode: doc.address.postalCode ?? '',
        }
      : null,
    tracking: doc.tracking ?? null,
  }
}
