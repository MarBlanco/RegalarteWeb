import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Producto', plural: 'Productos' },
  admin: {
    useAsTitle: 'title',
    description:
      'Catálogo único de productos REGALARTE. No existen catálogos paralelos para mayoristas: el flag isWholesaleAvailable define qué productos aplican precio B2B.',
    defaultColumns: [
      'title',
      'category',
      'price',
      'stock',
      'soldOut',
      'isSolistica',
      'isWholesaleAvailable',
      'active',
      'featured',
    ],
    group: 'Catálogo',
    listSearchableFields: ['title', 'slug', 'sku'],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => {
      const u = user as { role?: string } | null
      if (!u) return false
      return u.role === 'admin' || u.role === 'staff'
    },
    update: ({ req: { user } }) => {
      const u = user as { role?: string } | null
      if (!u) return false
      return u.role === 'admin' || u.role === 'staff'
    },
    delete: ({ req: { user } }) => {
      const u = user as { role?: string } | null
      if (!u) return false
      return u.role === 'admin' || u.role === 'staff'
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Título',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Slug',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'richText',
      label: 'Descripción',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          required: true,
          min: 0,
          label: 'Precio minorista',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'compareAtPrice',
          type: 'number',
          min: 0,
          label: 'Precio tachado',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'wholesalePrice',
          type: 'number',
          min: 0,
          label: 'Precio mayorista',
          admin: {
            width: '50%',
            description: 'Si está vacío y el producto mayorista, no aplica precio B2B.',
          },
        },
        {
          name: 'isWholesaleAvailable',
          type: 'checkbox',
          defaultValue: false,
          label: 'Disponible mayorista',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sku',
          type: 'text',
          label: 'SKU',
          admin: {
            width: '50%',
          },
        },
        {
          name: 'stock',
          type: 'number',
          min: 0,
          defaultValue: 0,
          label: 'Stock',
          admin: {
            description:
              'Baja solo cuando un pedido pasa a "Pagado". Un reembolso no repone unidades: sumalas a mano si vuelven a la venta.',
            width: '50%',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'active',
          type: 'checkbox',
          defaultValue: true,
          label: 'Activo',
          admin: {
            width: '25%',
          },
        },
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: false,
          label: 'Destacado',
          admin: {
            width: '25%',
          },
        },
        {
          name: 'isSolistica',
          type: 'checkbox',
          defaultValue: false,
          label: 'Universo Solística',
          admin: {
            width: '25%',
            description:
              'Marca el producto como parte del universo Solística. No es un catálogo paralelo: sigue siendo un producto REGALARTE.',
          },
        },
        {
          name: 'sortOrder',
          type: 'number',
          defaultValue: 0,
          label: 'Orden',
          admin: {
            width: '25%',
          },
        },
      ],
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: false,
      required: true,
      label: 'Categoría',
    },
    {
      name: 'soldOut',
      type: 'checkbox',
      defaultValue: false,
      label: 'Agotado',
      admin: {
        description:
          'El producto sigue visible en catálogo y PDP pero no se puede comprar.',
      },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'product-tags',
      hasMany: true,
      label: 'Tags',
    },
    {
      name: 'shippingPackage',
      type: 'group',
      label: 'Paquete de envío',
      admin: {
        description:
          'Peso y medidas del producto ya embalado. Se usa para calcular el envío según el paquete (hoy el costo es 0 y el checkout muestra "A coordinar").',
      },
      fields: [
        { name: 'weightGrams', type: 'number', min: 0, label: 'Peso (gramos)' },
        { name: 'lengthCm', type: 'number', min: 0, label: 'Largo (cm)' },
        { name: 'widthCm', type: 'number', min: 0, label: 'Ancho (cm)' },
        { name: 'heightCm', type: 'number', min: 0, label: 'Alto (cm)' },
      ],
    },
    {
      name: 'attributes',
      type: 'relationship',
      relationTo: 'product-attributes',
      hasMany: true,
      label: 'Atributos',
    },
    {
      name: 'images',
      type: 'relationship',
      relationTo: 'product-images',
      hasMany: true,
      label: 'Imágenes',
    },
    {
      name: 'seoTitle',
      type: 'text',
      label: 'SEO · Título',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'seoDescription',
      type: 'textarea',
      label: 'SEO · Descripción',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
