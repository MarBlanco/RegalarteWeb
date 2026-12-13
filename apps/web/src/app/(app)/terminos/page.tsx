import type { Metadata } from 'next'
import { LegalPage, type LegalSection } from '@/components/legal/legal-page'

export const metadata: Metadata = {
  title: 'Términos y condiciones',
  description: 'Condiciones de uso de la tienda, compras, envíos, cambios y devoluciones.',
  alternates: { canonical: '/terminos' },
}

// Texto base: conviene revisarlo con un asesor legal. Datos del titular cargados el 2026-12-01.
const SECTIONS: LegalSection[] = [
  {
    title: 'Quiénes somos',
    paragraphs: [
      'Este sitio es operado por Leonor Soledad Barrios Cepeda, CUIT 27-27259187-9, con domicilio en Lugones 5, Colón, Entre Ríos, Argentina, bajo la marca Solística / REGALARTE.',
      'Para consultas podés escribirnos a solisticaoficial@gmail.com o por los canales indicados en la sección Ayuda.',
    ],
  },
  {
    title: 'Aceptación',
    paragraphs: [
      'Al navegar o comprar en este sitio aceptás estos términos. Si no estás de acuerdo, te pedimos que no uses la tienda.',
    ],
  },
  {
    title: 'Productos y precios',
    paragraphs: [
      'Las fotos son ilustrativas y los colores pueden variar levemente según la pantalla. Al ser productos artesanales, pueden existir pequeñas diferencias entre unidades.',
      'Los precios están expresados en pesos argentinos e incluyen los impuestos que correspondan. Podemos modificarlos sin aviso previo; se aplica el precio vigente al confirmar el pedido.',
      'La disponibilidad está sujeta a stock. Si un producto no está disponible después de tu compra, te contactaremos para ofrecerte una alternativa o el reintegro.',
    ],
  },
  {
    title: 'Compra y pago',
    paragraphs: [
      'Para comprar necesitás una cuenta y completar tus datos de contacto y entrega. El pedido se confirma cuando el pago es aprobado.',
      'Los pagos se procesan a través de Mercado Pago. No almacenamos los datos de tu tarjeta; el tratamiento de esos datos corresponde a Mercado Pago según sus propias condiciones.',
    ],
  },
  {
    title: 'Envíos y retiro',
    paragraphs: [
      'Realizamos envíos a todo el país a través de Correo Argentino, Vía Cargo o coordinando directamente con el vendedor. El costo y el plazo estimado se informan al finalizar la compra y pueden variar según el destino.',
      'También ofrecemos retiro en nuestro local (12 de Abril 287, Shopping Colón, Colón, Entre Ríos), sin costo; coordiná día y horario con nosotros.',
    ],
  },
  {
    title: 'Cambios, devoluciones y arrepentimiento',
    paragraphs: [
      'Si recibís un producto con fallas o distinto del pedido, contactanos cuanto antes con tu número de pedido y fotos, por correo o al 11 5858-2146, y vemos cada caso en particular para coordinar el cambio o el reintegro.',
      'Conforme a la Ley 24.240 de Defensa del Consumidor, tenés derecho a revocar la compra dentro de los diez (10) días corridos desde que recibís el producto o se celebra el contrato, lo último que ocurra, sin costo y siempre que el producto esté sin uso y en su empaque original. Podés ejercerlo desde el botón de arrepentimiento (/arrepentimiento) o escribiéndonos por los canales de contacto. Los gastos de devolución corren por nuestra cuenta.',
    ],
  },
  {
    title: 'Propiedad intelectual',
    paragraphs: [
      'Las marcas, logos, textos, fotografías y diseños del sitio pertenecen a su titular y no pueden usarse sin autorización escrita.',
    ],
  },
  {
    title: 'Responsabilidad',
    paragraphs: [
      'Las velas y los productos aromáticos deben usarse según las indicaciones de cada ficha, lejos de niños, mascotas y materiales inflamables, y nunca sin supervisión. No respondemos por daños derivados de un uso distinto del indicado.',
    ],
  },
  {
    title: 'Ley aplicable y jurisdicción',
    paragraphs: [
      'Estos términos se rigen por las leyes de la República Argentina. Ante cualquier controversia, el consumidor puede acudir a los tribunales competentes de su domicilio.',
      'Defensa del Consumidor: podés presentar reclamos ante la autoridad de aplicación de tu jurisdicción o en argentina.gob.ar/produccion/defensadelconsumidor.',
    ],
  },
]

export default function TerminosPage() {
  return (
    <LegalPage
      title="Términos y condiciones"
      updated="1 de diciembre de 2026"
      intro="Estas son las condiciones que rigen el uso de la tienda y las compras realizadas en ella."
      sections={SECTIONS}
    />
  )
}
