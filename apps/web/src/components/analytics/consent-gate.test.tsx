import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ConsentGate } from './consent-gate'

// El setup global simula localStorage sin guardar nada: acá se usa uno en memoria.
beforeEach(() => {
  const data: Record<string, string> = {}
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => data[k] ?? null,
      setItem: (k: string, v: string) => void (data[k] = v),
    },
  })
})

describe('ConsentGate', () => {
  it('sin decisión no carga analítica y muestra el aviso', async () => {
    render(<ConsentGate><span>tracker</span></ConsentGate>)
    expect(await screen.findByRole('region', { name: 'Aviso de cookies' })).toBeInTheDocument()
    expect(screen.queryByText('tracker')).toBeNull()
  })

  it('al aceptar carga la analítica y recuerda la decisión', async () => {
    const { unmount } = render(<ConsentGate><span>tracker</span></ConsentGate>)
    fireEvent.click(await screen.findByRole('button', { name: 'Aceptar' }))
    expect(screen.getByText('tracker')).toBeInTheDocument()
    unmount()
    render(<ConsentGate><span>tracker</span></ConsentGate>)
    expect(await screen.findByText('tracker')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Aviso de cookies' })).toBeNull()
  })

  it('al rechazar no carga analítica', async () => {
    render(<ConsentGate><span>tracker</span></ConsentGate>)
    fireEvent.click(await screen.findByRole('button', { name: 'Solo las necesarias' }))
    expect(screen.queryByText('tracker')).toBeNull()
  })
})
