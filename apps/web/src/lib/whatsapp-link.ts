/**
 * Enlace de WhatsApp con un mensaje ya escrito. Solo se agrega el texto en enlaces de
 * WhatsApp (https); cualquier otro destino se devuelve igual.
 */
const WHATSAPP_HOSTS = new Set(['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'])

export function whatsappLink(baseUrl: string, text: string): string {
  try {
    const url = new URL(baseUrl)
    if (url.protocol !== 'https:' || !WHATSAPP_HOSTS.has(url.hostname)) return baseUrl
    url.searchParams.set('text', text)
    return url.toString()
  } catch {
    return baseUrl
  }
}
