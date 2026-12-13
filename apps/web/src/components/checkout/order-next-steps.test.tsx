import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OrderNextSteps, type NextStepsOrder } from './order-next-steps'

const links = {
  whatsapp: 'https://wa.me/5491158582146',
  instagram: 'https://www.instagram.com/solistica_oficial/',
}

const shipped: NextStepsOrder = {
  orderNumber: 'RG-2026-00007',
  status: 'paid',
  pickup: false,
  address: { street: 'Lugones 5', city: 'Colón', province: 'Entre Ríos', postalCode: '3280' },
  tracking: null,
}

describe('OrderNextSteps', () => {
  it('pedido pagado con envío: tres pasos con el plazo de 48 hs, dirección y ayuda', () => {
    render(<OrderNextSteps order={shipped} links={links} />)
    expect(screen.getByText(/dentro de las 48 hs con Cargo o Correo Argentino/)).toBeInTheDocument()
    // El número de la calle va oculto: el enlace de la página no identifica a su dueño.
    expect(screen.getByText(/Lugones •, Colón/)).toBeInTheDocument()
    expect(screen.queryByText(/Lugones 5/)).toBeNull()
    expect(screen.getByText(/¿Está mal\? Escribinos antes de que lo despachemos/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a Instagram' })).toHaveAttribute('href', links.instagram)
    // Sin código cargado no hay botón de seguimiento ni promesa de fecha.
    expect(screen.queryByRole('link', { name: 'Seguir mi envío' })).toBeNull()
  })

  it('el WhatsApp abre con el número de pedido ya escrito', () => {
    render(<OrderNextSteps order={shipped} links={links} />)
    const href = screen.getByRole('link', { name: 'Escribir por WhatsApp' }).getAttribute('href') ?? ''
    expect(new URL(href).searchParams.get('text')).toContain('RG-2026-00007')
  })

  it('con código de Correo Argentino muestra el botón de seguimiento', () => {
    render(
      <OrderNextSteps
        order={{ ...shipped, tracking: { carrier: 'correo_argentino', code: 'AB123' } }}
        links={links}
      />,
    )
    expect(screen.getByText('AB123')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Seguir mi envío' })).toHaveAttribute(
      'href',
      'https://www.correoargentino.com.ar/seguimiento-de-envios',
    )
  })

  it('con código de Cargo muestra el código sin enlace inventado', () => {
    render(
      <OrderNextSteps
        order={{ ...shipped, tracking: { carrier: 'cargo', code: 'C-99' } }}
        links={links}
      />,
    )
    expect(screen.getByText('C-99')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Seguir mi envío' })).toBeNull()
  })

  it('retiro en local: dónde retirar y Google Maps, sin dirección de envío', () => {
    render(<OrderNextSteps order={{ ...shipped, pickup: true }} links={links} />)
    expect(screen.getByText(/Llevá tu DNI/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver en Google Maps' })).toBeInTheDocument()
    expect(screen.queryByText('Enviamos a')).toBeNull()
    expect(screen.queryByText(/dentro de las 48 hs/)).toBeNull()
  })

  it('pedido sin pagar: no promete envío ni pide seguirnos, pero deja escribir', () => {
    render(<OrderNextSteps order={{ ...shipped, status: 'pending' }} links={links} />)
    expect(screen.queryByText('Qué pasa ahora')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Ir a Instagram' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Escribir por WhatsApp' })).toBeInTheDocument()
  })
})
