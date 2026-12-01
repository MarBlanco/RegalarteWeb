import type { Metadata } from 'next'
import { LegalPage, type LegalSection } from '@/components/legal/legal-page'

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description: 'Qué datos personales recopilamos, para qué los usamos y cómo ejercer tus derechos.',
  alternates: { canonical: '/privacidad' },
}

// BORRADOR: texto base para revisión del titular y de su asesor legal antes de publicar.
// Los datos entre [corchetes] se completan con los datos reales del negocio.
const SECTIONS: LegalSection[] = [
  {
    title: 'Responsable del tratamiento',
    paragraphs: [
      'El responsable de tus datos personales es [razón social o nombre del titular], CUIT [número], con domicilio en [domicilio], Argentina. Contacto: [correo de contacto].',
    ],
  },
  {
    title: 'Qué datos recopilamos',
    paragraphs: [
      'Datos de tu cuenta: nombre, correo electrónico y contraseña (almacenada de forma cifrada).',
      'Datos de tus pedidos: dirección de entrega, teléfono, productos comprados e historial de pedidos.',
      'Datos técnicos de navegación, como el tipo de dispositivo y las páginas visitadas, mediante cookies y herramientas de análisis.',
    ],
  },
  {
    title: 'Para qué los usamos',
    paragraphs: [
      'Procesar y entregar tus pedidos, gestionar tu cuenta, responder consultas y cumplir obligaciones legales y fiscales.',
      'Enviarte comunicaciones sobre novedades solo si lo aceptás; podés darte de baja en cualquier momento.',
      'Mejorar el sitio a partir de estadísticas de uso.',
    ],
  },
  {
    title: 'Con quién los compartimos',
    paragraphs: [
      'Solo con proveedores necesarios para brindar el servicio: Mercado Pago (procesamiento de pagos), empresas de transporte (entrega), servicios de envío de correo electrónico y herramientas de análisis. Cada uno trata los datos según su propia política.',
      'No vendemos tus datos personales.',
    ],
  },
  {
    title: 'Cookies',
    paragraphs: [
      'Usamos cookies necesarias para el funcionamiento del sitio (sesión y carrito) y, cuando corresponda, cookies de análisis. Podés bloquearlas desde la configuración de tu navegador, aunque algunas funciones podrían dejar de andar.',
    ],
  },
  {
    title: 'Conservación y seguridad',
    paragraphs: [
      'Conservamos los datos mientras mantengas tu cuenta y durante los plazos exigidos por la ley. Aplicamos medidas técnicas razonables para protegerlos.',
    ],
  },
  {
    title: 'Tus derechos',
    paragraphs: [
      'Conforme a la Ley 25.326 de Protección de Datos Personales, podés acceder, rectificar y suprimir tus datos escribiéndonos a [correo de contacto].',
      'La Agencia de Acceso a la Información Pública, en su carácter de órgano de control de la Ley 25.326, tiene la atribución de atender las denuncias y reclamos de quienes vean afectados sus derechos por incumplimiento de las normas de protección de datos personales.',
    ],
  },
  {
    title: 'Cambios en esta política',
    paragraphs: [
      'Podemos actualizar esta política. Publicaremos la versión vigente en esta página con su fecha de actualización.',
    ],
  },
]

export default function PrivacidadPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      updated="[fecha de publicación]"
      intro="Te explicamos qué datos personales tratamos cuando usás la tienda y cómo cuidarlos."
      sections={SECTIONS}
    />
  )
}
