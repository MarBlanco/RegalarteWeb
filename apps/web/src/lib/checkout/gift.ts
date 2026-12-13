/**
 * Compra de regalo. Se guarda dentro de la nota del pedido (sin cambiar el esquema) como una
 * línea "REGALO: …" al final, para que el equipo la vea al armar el paquete.
 */
export const GIFT_NOTE_PREFIX = 'REGALO'
export const GIFT_MESSAGE_MAX = 300

export interface GiftOptions {
  isGift: boolean
  message: string
}

export function giftLine(gift: GiftOptions): string | null {
  if (!gift.isGift) return null
  const message = gift.message.trim().slice(0, GIFT_MESSAGE_MAX)
  return message
    ? `${GIFT_NOTE_PREFIX}: sin precios en el paquete. Dedicatoria: ${message}`
    : `${GIFT_NOTE_PREFIX}: sin precios en el paquete.`
}

/** Agrega la línea de regalo al final de la nota (así el prefijo de retiro se conserva al inicio). */
export function applyGift<T extends { notes: { message: string } }>(
  values: T,
  gift: GiftOptions,
): T {
  const line = giftLine(gift)
  if (!line) return values
  const current = values.notes.message.trim()
  return { ...values, notes: { message: current ? `${current}\n${line}` : line } }
}

export function isGiftNote(message: string | null | undefined): boolean {
  return (message ?? '').split('\n').some((l) => l.startsWith(`${GIFT_NOTE_PREFIX}:`))
}
