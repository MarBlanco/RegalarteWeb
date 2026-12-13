/** Id de ancla de una sección legal a partir de su título ("Cambios, devoluciones…" → "cambios-devoluciones…"). */
export function legalSectionId(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Política de cambios y devoluciones: sección de Términos (el título debe coincidir con el de la página). */
export const RETURNS_POLICY_HREF = `/terminos#${legalSectionId('Cambios, devoluciones y arrepentimiento')}`
