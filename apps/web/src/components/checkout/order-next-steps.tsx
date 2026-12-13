import { Button } from '@/components/ui/button'
import type { OrderStatus } from '@/lib/orders/transitions'
import { resolveTracking, type OrderTracking } from '@/lib/orders/tracking'
import { whatsappOrderLink } from '@/lib/orders/support-link'
import { PICKUP_POINT, formatAddressLine } from '@/lib/checkout/delivery'
import type { CheckoutAddress } from '@/lib/checkout/types'

export interface NextStepsOrder {
  orderNumber: string
  status: OrderStatus
  /** true si es un retiro en local (no hay envío). */
  pickup: boolean
  address?: CheckoutAddress | null
  tracking?: OrderTracking | null
}

export interface NextStepsLinks {
  whatsapp: string
  instagram: string
}

const PICKUP_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${PICKUP_POINT.name}, Argentina`,
)}`

function Steps({ items }: Readonly<{ items: string[] }>) {
  return (
    <ol className="space-y-2 text-left text-sm">
      {items.map((text, index) => (
        <li key={text} className="flex gap-3">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F6E9D8] text-xs font-bold text-[#8A5A33]"
          >
            {index + 1}
          </span>
          <span className="pt-0.5 text-[#38271D]">{text}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Lo que sigue después de pagar: qué pasa ahora, a dónde va (o dónde se retira),
 * seguimiento si ya se despachó, cómo escribirnos y cómo seguirnos. La confirmación
 * va arriba; esto va debajo. Nada de esto promete algo que la tienda no hace:
 * no hay aviso por mail, por eso el seguimiento se ve acá y en el WhatsApp.
 */
export function OrderNextSteps({
  order,
  links,
}: Readonly<{ order: NextStepsOrder; links: NextStepsLinks }>) {
  const paid = order.status === 'paid' || order.status === 'fulfilled'
  const tracking = paid ? resolveTracking(order.tracking) : null
  const whatsapp = whatsappOrderLink(links.whatsapp, order.orderNumber)
  // El enlace de la página es "quien lo tenga entra" (firma sin vencimiento y el
  // pedido no tiene un usuario dueño): el número de la calle no se muestra completo.
  const addressLine = order.address
    ? formatAddressLine({ ...order.address, street: order.address.street.replace(/\d/g, '•') })
    : ''

  return (
    <div className="space-y-5 border-t border-[#F1E9DD] pt-5 text-left">
      {paid && order.status === 'paid' ? (
        <section aria-labelledby="que-sigue" className="space-y-3">
          <h2 id="que-sigue" className="text-sm font-bold uppercase tracking-wide text-[#5C4A3D]">
            Qué pasa ahora
          </h2>
          <Steps
            items={
              order.pickup
                ? [
                    'Preparamos tu pedido.',
                    'Coordinamos con vos el día y horario del retiro.',
                    `Lo retirás en ${PICKUP_POINT.name}.`,
                  ]
                : [
                    'Preparamos tu pedido.',
                    'Lo despachamos dentro de las 48 hs con Cargo o Correo Argentino.',
                    'Te llega a tu domicilio.',
                  ]
            }
          />
        </section>
      ) : null}

      {paid && tracking ? (
        <section aria-labelledby="seguimiento" className="space-y-2 rounded-lg bg-[#FBF7F1] p-4">
          <h2 id="seguimiento" className="text-sm font-bold uppercase tracking-wide text-[#5C4A3D]">
            Tu envío salió con {tracking.carrierLabel}
          </h2>
          <p className="text-sm text-[#38271D]">
            Código de seguimiento: <strong className="select-all tabular-nums">{tracking.code}</strong>
          </p>
          {tracking.url ? (
            <Button asChild>
              <a href={tracking.url} target="_blank" rel="noopener noreferrer">
                Seguir mi envío
              </a>
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Consultalo en la web de {tracking.carrierLabel} con este código.
            </p>
          )}
        </section>
      ) : null}

      {paid && order.pickup ? (
        <section aria-labelledby="retiro" className="space-y-2">
          <h2 id="retiro" className="text-sm font-bold uppercase tracking-wide text-[#5C4A3D]">
            Dónde retirás
          </h2>
          <p className="text-sm text-[#38271D]">
            {PICKUP_POINT.name}. Llevá tu DNI y el número de pedido ({order.orderNumber}).
          </p>
          <a
            href={PICKUP_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[#A15C38] underline underline-offset-4"
          >
            Ver en Google Maps
          </a>
        </section>
      ) : null}

      {paid && !order.pickup && addressLine ? (
        <section aria-labelledby="direccion" className="space-y-1">
          <h2 id="direccion" className="text-sm font-bold uppercase tracking-wide text-[#5C4A3D]">
            Enviamos a
          </h2>
          <p className="text-sm text-[#38271D]">{addressLine}</p>
          <p className="text-sm text-muted-foreground">
            ¿Está mal? Escribinos antes de que lo despachemos y la cambiamos.
          </p>
        </section>
      ) : null}

      <section aria-labelledby="ayuda" className="space-y-2">
        <h2 id="ayuda" className="text-sm font-bold uppercase tracking-wide text-[#5C4A3D]">
          ¿Algo con tu pedido? Escribinos
        </h2>
        <p className="text-sm text-muted-foreground">Te responde una persona, no un bot.</p>
        <Button asChild variant="outline">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            Escribir por WhatsApp
          </a>
        </Button>
      </section>

      {paid ? (
        <section aria-labelledby="seguinos" className="space-y-2">
          <h2 id="seguinos" className="text-sm font-bold uppercase tracking-wide text-[#5C4A3D]">
            Seguinos
          </h2>
          <p className="text-sm text-muted-foreground">
            Los lanzamientos y las ofertas salen primero en Instagram.
          </p>
          <Button asChild variant="outline">
            <a href={links.instagram} target="_blank" rel="noopener noreferrer">
              Ir a Instagram
            </a>
          </Button>
        </section>
      ) : null}
    </div>
  )
}
