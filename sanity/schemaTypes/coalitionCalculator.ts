import {defineArrayMember, defineField, defineType} from 'sanity'
import {
  ALLOWED_COALITION_COLORS,
  STORTINGET_2025_2029_PARTIES,
} from '../../src/lib/coalitionCalculator/normalize'

const COLOR_OPTIONS = ALLOWED_COALITION_COLORS.map((token) => ({
  title: token.charAt(0).toUpperCase() + token.slice(1),
  value: token,
}))

const STORTINGET_CODE_OPTIONS = STORTINGET_2025_2029_PARTIES.map((party) => ({
  title: `${party.name} (${party.seats} mandater)`,
  value: party.code,
}))

export const coalitionCalculatorParty = defineType({
  name: 'coalitionCalculatorParty',
  title: 'Party / Group',
  type: 'object',
  fields: [
    defineField({
      name: 'code',
      title: 'Short Code',
      type: 'string',
      description: 'Short party code (e.g. Ap, SV, MDG, Frp).',
      validation: (rule) => rule.required().max(24),
    }),
    defineField({
      name: 'name',
      title: 'Display Name',
      type: 'string',
      description: 'Party label displayed on the card.',
      validation: (rule) => rule.required().max(48),
    }),
    defineField({
      name: 'seats',
      title: 'Seats (Mandater)',
      type: 'number',
      validation: (rule) => rule.required().integer().min(1).max(1000),
    }),
    defineField({
      name: 'color',
      title: 'Accent Colour',
      type: 'string',
      options: {list: COLOR_OPTIONS},
      initialValue: 'blue',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'selectedByDefault',
      title: 'Pre-selected on load',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  preview: {
    select: {name: 'name', seats: 'seats', selected: 'selectedByDefault'},
    prepare({name, seats, selected}) {
      return {
        title: `${name || 'Party'} (${seats ?? 0})`,
        subtitle: selected ? 'Pre-selected' : 'Unchecked by default',
      }
    },
  },
})

export const coalitionCalculator = defineType({
  name: 'coalitionCalculator',
  title: 'Majority Calculator',
  type: 'object',
  fields: [
    defineField({
      name: 'preset',
      title: 'Parliament / Council Preset',
      type: 'string',
      options: {
        list: [
          {title: 'Stortinget 2025–2029 (169 seats, 85 for majority)', value: 'stortinget-2025-2029'},
          {title: 'Custom Parliament / Municipal Council', value: 'custom'},
        ],
        layout: 'radio',
      },
      initialValue: 'stortinget-2025-2029',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Title (Optional)',
      type: 'string',
      description: 'Optional heading displayed above the calculator.',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'intro',
      title: 'Intro Text',
      type: 'string',
      description:
        'Short explanation shown above the seat counter. Leave blank to use the standard localized prompt.',
      validation: (rule) => rule.max(320),
    }),
    defineField({
      name: 'defaultSelectedCodes',
      title: 'Pre-selected Parties (Stortinget Preset)',
      type: 'array',
      description:
        'Choose which Stortinget parties start checked (e.g. Ap, Sp, SV, Rødt = 80 seats).',
      of: [defineArrayMember({type: 'string'})],
      options: {
        list: STORTINGET_CODE_OPTIONS,
      },
      hidden: ({parent}) => parent?.preset === 'custom',
    }),
    defineField({
      name: 'totalSeats',
      title: 'Total Seats (Custom Only)',
      type: 'number',
      description: 'Leave blank to sum all party seats automatically.',
      hidden: ({parent}) => parent?.preset !== 'custom',
      validation: (rule) => rule.integer().min(2).max(2000),
    }),
    defineField({
      name: 'majorityThreshold',
      title: 'Seats Required for Majority (Custom Only)',
      type: 'number',
      description: 'Leave blank to use floor(totalSeats / 2) + 1.',
      hidden: ({parent}) => parent?.preset !== 'custom',
      validation: (rule) => rule.integer().min(1).max(2000),
    }),
    defineField({
      name: 'parties',
      title: 'Parties / Groups (Custom Only)',
      type: 'array',
      of: [defineArrayMember({type: 'coalitionCalculatorParty'})],
      hidden: ({parent}) => parent?.preset !== 'custom',
      validation: (rule) =>
        rule.custom((parties, context) => {
          const parent = context.parent as {preset?: string} | undefined
          if (parent?.preset === 'custom' && (!Array.isArray(parties) || parties.length < 2)) {
            return 'Add at least two parties when using a custom parliament/council.'
          }
          return true
        }),
    }),
    defineField({
      name: 'sourceNote',
      title: 'Source & Methodology Note',
      type: 'string',
      description:
        'Shown below the calculator buttons. Leave blank for the default Stortinget 2025–2029 citation.',
      validation: (rule) => rule.max(320),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      preset: 'preset',
      defaultSelectedCodes: 'defaultSelectedCodes',
      parties: 'parties',
    },
    prepare({title, preset, defaultSelectedCodes, parties}) {
      if (preset === 'custom') {
        const count = Array.isArray(parties) ? parties.length : 0
        return {
          title: title || 'Custom Majority Calculator',
          subtitle: `Majority Calculator · Custom (${count} parties)`,
        }
      }
      const selected = Array.isArray(defaultSelectedCodes) ? defaultSelectedCodes : []
      const seatSum = STORTINGET_2025_2029_PARTIES.reduce(
        (sum, p) => (selected.includes(p.code) ? sum + p.seats : sum),
        0,
      )
      return {
        title: title || 'Stortinget 2025–2029 Majority Calculator',
        subtitle: `Majority Calculator · ${seatSum}/169 pre-selected (${selected.join(', ') || 'none'})`,
      }
    },
  },
})

export const coalitionCalculatorBlockMember = defineArrayMember({
  type: 'coalitionCalculator',
})
