import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Testimonials } from './testimonials'

describe('Testimonials', () => {
  it('sin opiniones reales cargadas no dibuja nada', () => {
    const { container } = render(<Testimonials />)
    expect(container).toBeEmptyDOMElement()
  })
})
