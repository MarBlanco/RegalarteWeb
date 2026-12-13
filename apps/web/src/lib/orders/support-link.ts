/**
 * Enlace de WhatsApp con el número de pedido ya escrito, para que el cliente no
 * tenga que repetirlo. Solo se agrega el texto en enlaces de WhatsApp; cualquier
 * otro destino se devuelve igual.
 */
const WHATSAPP_HOSTS = new Set(['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'])

export function whatsappOrderLink(baseUrl: string, orderNumber: string): string {
  try {
    const url = new URL(baseUrl)
    if (url.protocol !== 'https:' || !WHATSAPP_HOSTS.has(url.hostname)) return baseUrl
    url.searchParams.set('text', `Hola! Tengo una consulta por mi pedido ${orderNumber}`)
    return url.toString()
  } catch {
    return baseUrl
  }
}
