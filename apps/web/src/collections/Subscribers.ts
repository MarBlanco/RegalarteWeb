import type { CollectionConfig } from 'payload'

/**
 * Suscriptores del newsletter (formulario del footer).
 *
 * Datos personales: solo admin lee, edita o elimina. El alta pública pasa
 * por `/api/newsletter`, que crea con la Local API (sin access control), así
 * que la REST de Payload no puede crear suscriptores.
 */
const adminOnly = ({ req: { user } }: { req: { user: unknown } }) =>
  (user as { role?: string } | null)?.role === 'admin'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Suscriptor', plural: 'Suscriptores' },
  admin: {
    useAsTitle: 'email',
    group: 'Operación',
    description:
      'Correos de quienes se suscribieron al newsletter. Solo admin. Para campañas: filtrá los activos y exportá la lista.',
    defaultColumns: ['email', 'active', 'source', 'createdAt'],
    listSearchableFields: ['email'],
  },
  access: {
    read: adminOnly,
    create: () => false,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && typeof data.email === 'string') {
          data.email = data.email.trim().toLowerCase()
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      index: true,
      label: 'Correo',
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      label: 'Activo',
      admin: {
        description: 'Destildalo si la persona pide darse de baja.',
      },
    },
    {
      name: 'source',
      type: 'text',
      defaultValue: 'footer',
      label: 'Origen',
    },
  ],
  timestamps: true,
}
