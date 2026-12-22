import { defineInterface } from '@directus/extensions-sdk'
import Component from './interface.vue'

export default defineInterface({
  id: 'plandalf-element',
  name: 'Plandalf element',
  icon: 'shopping_cart',
  description: 'Add a Buy button, Checkout or Deadline timer.',
  types: ['json'],
  component: Component,
  options: [
    {
      field: 'siteSettings',
      name: 'Use this field for site settings',
      type: 'boolean',
      schema: { default_value: false },
      meta: {
        interface: 'boolean',
        note: 'Turn this on only for the field that holds your shared Plandalf settings.',
      },
    },
  ],
})
