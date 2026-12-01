import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { NewsletterForm } from './newsletter-form'

const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function submitWith(email: string) {
  fireEvent.change(screen.getByLabelText('Tu email'), { target: { value: email } })
  fireEvent.click(screen.getByRole('button', { name: 'Suscribirse' }))
}

describe('NewsletterForm', () => {
  it('envía el correo a /api/newsletter y confirma', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: () => Promise.resolve({ ok: true }) })
    render(<NewsletterForm />)
    submitWith('ana@mail.com')
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Gracias por suscribirte'))
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/newsletter')
    expect(JSON.parse(init.body)).toMatchObject({ email: 'ana@mail.com', website: '' })
  })

  it('muestra el error del servidor y deja reintentar', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ ok: false, error: 'Ingresá un correo válido' }),
    })
    render(<NewsletterForm />)
    submitWith('mal')
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Ingresá un correo válido'))
    expect((screen.getByRole('button', { name: 'Suscribirse' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('error de red: mensaje sin romper la pantalla', async () => {
    fetchMock.mockRejectedValue(new Error('offline'))
    render(<NewsletterForm />)
    submitWith('ana@mail.com')
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Sin conexión'))
  })
})
