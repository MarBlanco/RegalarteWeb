import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  OrderConfirmation,
  type OrderConfirmationData,
} from '@/components/checkout/order-confirmation'
import { OrderNextSteps } from '@/components/checkout/order-next-steps'
import { getPaymentProvider } from '@/lib/payment'
import { resolveSocialLinks } from '@/lib/site-settings'
import { toNextStepsOrder, type ThanksOrderDoc } from '@/lib/orders/thanks'
import { verifyOrderSig } from '@/lib/mercadopago/return-urls'
import { isOrderStatus } from '@/lib/orders/transitions'

export const dynamic = 'force-dynamic'

interface PageProps {
  params?: Promise<{ id?: string }>
  searchParams?: Promise<{ sig?: string }>
}

/**
 * Confirmación del pedido registrado por el checkout. El id viaja con una
 * firma HMAC (secreto server-only), igual que el retorno de Mercado Pago:
 * sin firma válida no se puede consultar el pedido de otra persona.
 */
export default async function OrdenPage({
  params,
  searchParams,
}: Readonly<PageProps>) {
  const { id } = (await params) ?? {}
  const query = (await searchParams) ?? {}
  const orderId = Number(id)
  const sig = typeof query.sig === 'string' ? query.sig : null
  const secret = process.env.PAYLOAD_SECRET
  if (!Number.isInteger(orderId) || orderId <= 0 || !secret) notFound()
  if (!verifyOrderSig(orderId, sig, secret)) notFound()

  const payload = await getPayload({ config })
  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as (Omit<ThanksOrderDoc, 'status'> & { status: string }) | null
  if (!order || !isOrderStatus(order.status)) notFound()
  const doc: ThanksOrderDoc = { ...order, status: order.status }

  const stored = await payload.findGlobal({ slug: 'site-settings' }).catch(() => null)
  const social = resolveSocialLinks(stored)

  const data: OrderConfirmationData = {
    orderNumber: doc.orderNumber,
    status: doc.status,
    total: doc.total,
    firstName: doc.customer?.firstName,
  }
  return (
    <OrderConfirmation
      order={data}
      simulated={getPaymentProvider().name !== 'mercadopago'}
      nextSteps={
        <OrderNextSteps
          order={toNextStepsOrder(doc)}
          links={{ whatsapp: social.whatsapp, instagram: social.instagram }}
        />
      }
    />
  )
}
