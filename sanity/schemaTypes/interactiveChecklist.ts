import {defineArrayMember, defineField, defineType} from 'sanity'

export const interactiveChecklistItem = defineType({
  name: 'interactiveChecklistItem',
  title: 'Checklist Item',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Action Label',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'detail',
      title: 'Short Helper Note (Optional)',
      type: 'string',
      validation: (rule) => rule.max(220),
    }),
  ],
  preview: {
    select: {title: 'label', subtitle: 'detail'},
  },
})

export const interactiveChecklist = defineType({
  name: 'interactiveChecklist',
  title: 'Interactive Checklist',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Checklist Title',
      type: 'string',
      validation: (rule) => rule.required().max(140),
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle (Optional)',
      type: 'string',
      validation: (rule) => rule.max(220),
    }),
    defineField({
      name: 'items',
      title: 'Checklist Items',
      type: 'array',
      of: [defineArrayMember({type: 'interactiveChecklistItem'})],
      validation: (rule) => rule.required().min(3).max(12),
    }),
    defineField({
      name: 'completeMessage',
      title: 'Completion Banner Text (Optional)',
      type: 'string',
      validation: (rule) => rule.max(180),
    }),
    defineField({
      name: 'footerStrip',
      title: 'Quick Reference / Emergency Strip (Optional)',
      type: 'string',
      validation: (rule) => rule.max(240),
    }),
  ],
  preview: {
    select: {title: 'title', items: 'items'},
    prepare({title, items}) {
      const count = Array.isArray(items) ? items.length : 0
      return {
        title: title || 'Interactive Checklist',
        subtitle: `Interactive Checklist · ${count} items`,
      }
    },
  },
})

export const interactiveChecklistBlockMember = defineArrayMember({
  type: 'interactiveChecklist',
})
