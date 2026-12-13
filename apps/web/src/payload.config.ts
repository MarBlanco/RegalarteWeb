import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { es } from '@payloadcms/translations/languages/es'
import { s3Storage } from '@payloadcms/storage-s3'
import { resendAdapter } from '@payloadcms/email-resend'
import { migrations } from '@/migrations'
import path from 'path'
import { fileURLToPath } from 'url'
import { Users } from '@/collections/Users'
import { Media } from '@/collections/Media'
import { Categories } from '@/collections/Categories'
import { ProductTags } from '@/collections/ProductTags'
import { Products } from '@/collections/Products'
import { ProductAttributes } from '@/collections/ProductAttributes'
import { ProductImages } from '@/collections/ProductImages'
import { Orders } from '@/collections/Orders'
import { Coupons } from '@/collections/Coupons'
import { Subscribers } from '@/collections/Subscribers'
import { WithdrawalRequests } from '@/collections/WithdrawalRequests'
import { CommerceSettings } from '@/globals/CommerceSettings'
import { SiteSettings } from '@/globals/SiteSettings'
import { AyudaContent } from '@/globals/AyudaContent'
import { HomeContent } from '@/globals/HomeContent'
import { PdpContent } from '@/globals/PdpContent'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  // Panel de administración en español (es el idioma de la tienda).
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: 'es',
  },
  admin: {
    user: 'users',
    // El import map y los tipos no se regeneran solos al arrancar: sin R2 en el entorno local
    // el import map perdería el handler de storage-s3 y rompería el admin de producción.
    // Regenerar a mano (generate:importmap con R2 habilitado, generate:types).
    importMap: { autoGenerate: false },
    components: {
      beforeDashboard: ['@/components/admin/dashboard#AdminDashboard'],
    },
  },
  collections: [Users, Media, Categories, ProductTags, Products, ProductAttributes, ProductImages, Orders, Coupons, Subscribers, WithdrawalRequests],
  globals: [CommerceSettings, HomeContent, PdpContent, SiteSettings, AyudaContent],
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET || '',
  db: postgresAdapter({
    push: false,
    prodMigrations: migrations,
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  typescript: {
    autoGenerate: false,
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  email:
    process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.startsWith('placeholder')
      ? resendAdapter({
          defaultFromAddress: process.env.RESEND_FROM_EMAIL || 'noreply@regalarte.com',
          defaultFromName: process.env.RESEND_FROM_NAME || 'REGALARTE',
          apiKey: process.env.RESEND_API_KEY,
        })
      : undefined,
  plugins: [
    ...(process.env.R2_ACCESS_KEY_ID && !process.env.R2_ACCESS_KEY_ID.startsWith('placeholder')
      ? [
          s3Storage({
            collections: {
              media: {
                prefix: 'media',
              },
              'product-images': {
                prefix: 'product-images',
              },
            },
            bucket: process.env.R2_BUCKET || '',
            config: {
              region: 'auto',
              endpoint: process.env.R2_ENDPOINT || '',
              forcePathStyle: true,
              credentials: {
                accessKeyId: process.env.R2_ACCESS_KEY_ID,
                secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
              },
            },
          }),
        ]
      : []),
  ],
})
