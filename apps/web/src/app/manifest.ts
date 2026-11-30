import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'REGALARTE · Solística',
    short_name: 'REGALARTE',
    description: 'Velas, aromas y regalos para cada momento.',
    start_url: '/',
    display: 'standalone',
    lang: 'es-AR',
    background_color: '#faf6f1',
    theme_color: '#b5603a',
    icons: [{ src: '/icon.png', sizes: '256x256', type: 'image/png' }],
  }
}
