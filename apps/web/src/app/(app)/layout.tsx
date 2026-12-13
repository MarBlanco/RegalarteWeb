import React from 'react'
import './globals.css'
import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { WhatsAppFloat } from '@/components/layout/whatsapp-float'
import { Providers } from '@/providers'
import { EditModeBar } from '@/components/edit-mode/edit-mode-bar'
import { PostHog } from '@/components/analytics/posthog'
import { Clarity } from '@/components/analytics/clarity'
import { GoogleAnalytics } from '@/components/analytics/google-analytics'
import { ConsentGate } from '@/components/analytics/consent-gate'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || ''
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'Regalarte'

export const metadata: Metadata = {
  metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: 'Descubrí el regalo perfecto. Universo Solística y Regalarte.',
  applicationName: APP_NAME,
  generator: 'Next.js',
  authors: [{ name: APP_NAME }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'preconnect': 'https://fonts.googleapis.com https://fonts.gstatic.com https://www.googletagmanager.com https://www.clarity.ms https://app.posthog.com',
    'dns-prefetch': 'https://fonts.googleapis.com https://fonts.gstatic.com https://www.googletagmanager.com https://www.clarity.ms https://app.posthog.com',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className={`${inter.variable} ${playfair.variable}`}>
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <ConsentGate>
          <PostHog />
          <Clarity />
          <GoogleAnalytics />
        </ConsentGate>
        <Providers>
          <EditModeBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFloat />
        </Providers>
      </body>
    </html>
  )
}
