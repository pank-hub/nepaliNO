import {defineArrayMember, defineField, defineType} from 'sanity'

export const cityRuleExplorerItem = defineType({
  name: 'cityRuleExplorerItem',
  title: 'City / Region Entry',
  type: 'object',
  fields: [
    defineField({
      name: 'city',
      title: 'City / Region Name',
      type: 'string',
      validation: (rule) => rule.required().max(48),
    }),
    defineField({
      name: 'statusTone',
      title: 'Status Tone',
      type: 'string',
      initialValue: 'blue',
      options: {
        list: [
          {title: 'Positive / Public Event (Green)', value: 'green'},
          {title: 'Restricted / Cancelled (Red)', value: 'red'},
          {title: 'Caution / Mixed (Amber)', value: 'amber'},
          {title: 'Info / Neutral (Blue)', value: 'blue'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'statusBadge',
      title: 'Short Status Badge',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'primaryLabel',
      title: 'Primary Field Label',
      type: 'string',
      validation: (rule) => rule.max(50),
    }),
    defineField({
      name: 'primaryText',
      title: 'Primary Field Details',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required().max(360),
    }),
    defineField({
      name: 'secondaryLabel',
      title: 'Secondary Field Label',
      type: 'string',
      validation: (rule) => rule.max(50),
    }),
    defineField({
      name: 'secondaryText',
      title: 'Secondary Field Details',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required().max(360),
    }),
    defineField({
      name: 'tip',
      title: 'Practical Tip (Optional)',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'officialUrl',
      title: 'Official Kommune / Map URL (Optional)',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'officialLinkLabel',
      title: 'Official Link Label (Optional)',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
  ],
  preview: {
    select: {title: 'city', subtitle: 'statusBadge'},
  },
})

export const cityRuleExplorer = defineType({
  name: 'cityRuleExplorer',
  title: 'City Rule Switcher',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Block Title',
      type: 'string',
      validation: (rule) => rule.required().max(140),
    }),
    defineField({
      name: 'subtitle',
      title: 'Short Helper Subtitle (Optional)',
      type: 'string',
      validation: (rule) => rule.max(220),
    }),
    defineField({
      name: 'cities',
      title: 'Cities / Regions',
      type: 'array',
      of: [defineArrayMember({type: 'cityRuleExplorerItem'})],
      validation: (rule) => rule.required().min(2).max(12),
    }),
    defineField({
      name: 'sourceNote',
      title: 'Source Note (Optional)',
      type: 'string',
      validation: (rule) => rule.max(260),
    }),
  ],
  preview: {
    select: {title: 'title', cities: 'cities'},
    prepare({title, cities}) {
      const count = Array.isArray(cities) ? cities.length : 0
      return {
        title: title || 'City Rule Switcher',
        subtitle: `City Rule Switcher · ${count} cities`,
      }
    },
  },
})

export const cityRuleExplorerBlockMember = defineArrayMember({
  type: 'cityRuleExplorer',
})
