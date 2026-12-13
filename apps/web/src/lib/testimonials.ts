/**
 * Opiniones de clientes para la home. SOLO opiniones reales, con permiso de quien las
 * escribió: nunca se inventan ni se muestran de ejemplo. Mientras la lista esté vacía,
 * el bloque no se dibuja.
 */
export interface Testimonial {
  /** Texto textual de la opinión. */
  quote: string
  /** Cómo quiere figurar (nombre y, si quiere, ciudad). */
  author: string
  /** Producto al que se refiere, si corresponde. */
  product?: string
}

export const TESTIMONIALS: ReadonlyArray<Testimonial> = []
