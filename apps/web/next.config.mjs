import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // No generar AGENTS.md al correr `next dev`: el contrato de agentes es CLAUDE.md.
  agentRules: false,
  images: {
    remotePatterns: [
      // Cloudflare R2 public URL (configured via R2_PUBLIC_URL)
      {
        protocol: 'https',
        hostname: 'media.regalarte.com',
      },
      // Cloudflare R2 endpoint (e.g., ACCOUNT_ID.r2.cloudflarestorage.com)
      {
        protocol: 'https',
        hostname: '*.r2.cloudflarestorage.com',
      },
      // Local development
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
      },
    ],
    // Las imágenes subidas se sirven en /api/media/file/<archivo>?prefix=media:
    // Next solo optimiza rutas locales con query string si se declara acá.
    localPatterns: [
      { pathname: '/api/media/file/**' },
      { pathname: '/api/product-images/file/**' },
      { pathname: '/**', search: '' },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          ...(process.env.NODE_ENV === 'production'
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=63072000; includeSubDomains; preload',
                },
              ]
            : []),
        ],
      },
    ]
  },
}

export default withPayload(nextConfig)
