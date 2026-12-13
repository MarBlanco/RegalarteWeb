import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { ProductDetailActions } from './product-detail-actions'
import { useCartStore } from '@/lib/cart'

const product = { id: 9, slug: 'vela-9', title: 'Vela 9', price: 1000 }

beforeEach(() => {
  useCartStore.getState().clearCart()
  useCartStore.setState({ hydrated: true })
})

describe('PDP — compra por estado', () => {
  it('Activo: el botón agrega al carrito', () => {
    render(<ProductDetailActions product={product} stock={5} soldOut={false} />)
    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    expect(useCartStore.getState().items.map((i) => i.slug)).toEqual(['vela-9'])
  })

  it('Agotado manual: botón "Agotado" deshabilitado, sin selector de cantidad y no agrega', () => {
    render(<ProductDetailActions product={product} stock={5} soldOut />)
    const button = screen.getByRole('button', { name: 'Agotado' })
    expect(button).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Aumentar cantidad' })).toBeNull()
    fireEvent.click(button)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('sin stock: también bloqueado', () => {
    render(<ProductDetailActions product={product} stock={0} />)
    expect(screen.getByRole('button', { name: 'Agotado' })).toBeDisabled()
  })
})

describe('PDP — barra fija de compra en celular', () => {
  let callback: IntersectionObserverCallback | null = null

  beforeEach(() => {
    callback = null
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: IntersectionObserverCallback) {
          callback = cb
        }
        observe() {}
        disconnect() {}
      },
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  const setCtaVisible = (isIntersecting: boolean) =>
    act(() => callback?.([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver))

  it('aparece cuando el botón principal sale de la pantalla y agrega al carrito', () => {
    render(<ProductDetailActions product={product} stock={5} />)
    expect(screen.queryByTestId('sticky-buy-bar')).toBeNull()
    setCtaVisible(false)
    const bar = screen.getByTestId('sticky-buy-bar')
    fireEvent.click(bar.querySelector('button') as HTMLButtonElement)
    expect(useCartStore.getState().items.map((i) => i.slug)).toEqual(['vela-9'])
    setCtaVisible(true)
    expect(screen.queryByTestId('sticky-buy-bar')).toBeNull()
  })

  it('no aparece si el producto está agotado', () => {
    render(<ProductDetailActions product={product} soldOut />)
    setCtaVisible(false)
    expect(screen.queryByTestId('sticky-buy-bar')).toBeNull()
  })
})
