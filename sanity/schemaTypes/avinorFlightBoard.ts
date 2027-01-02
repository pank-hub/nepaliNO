import {defineArrayMember, defineField, defineType} from 'sanity'
import {isIsoDateString, NORWEGIAN_AIRPORTS} from '../../src/lib/flights/avinor'

export const avinorFlightBoard = defineType({
  name: 'avinorFlightBoard',
  title: 'Avinor Live Flight Board',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Title (Optional)',
      type: 'string',
      description: 'Optional heading displayed above the live flight checker.',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtitle (Optional)',
      type: 'string',
      description: 'Optional short explanation shown beneath the title.',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'defaultAirport',
      title: 'Default Norwegian Airport',
      type: 'string',
      options: {
        list: NORWEGIAN_AIRPORTS.map((ap) => ({
          title: ap.labelNb,
          value: ap.code,
        })),
      },
      initialValue: 'OSL',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'preset',
      title: 'Default Destination Filter',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          {
            title: 'Nepal Transit Hubs (Doha, Dubai, Abu Dhabi, Istanbul, Bangkok)',
            value: 'nepal-transit',
          },
          {title: 'All Flights at Selected Airport', value: 'all'},
          {title: 'Custom IATA Destination List', value: 'custom'},
        ],
      },
      initialValue: 'nepal-transit',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'customDestinations',
      title: 'Custom Destination IATA Codes',
      type: 'array',
      description: '3-letter IATA codes (e.g., DOH, DXB, IST). Used when preset is Custom.',
      of: [defineArrayMember({type: 'string'})],
      hidden: ({parent}) => parent?.preset !== 'custom',
      validation: (rule) =>
        rule.max(12).custom((items) => {
          if (!Array.isArray(items)) return true
          for (const item of items) {
            if (typeof item !== 'string' || !/^[A-Za-z0-9]{3}$/.test(item.trim())) {
              return 'Each destination must be a 3-letter IATA code (e.g. DOH, DXB, IST).'
            }
          }
          return true
        }),
    }),
    defineField({
      name: 'defaultDirection',
      title: 'Default Direction',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          {title: 'Both Arrivals & Departures', value: 'all'},
          {title: 'Arrivals only', value: 'A'},
          {title: 'Departures only', value: 'D'},
        ],
      },
      initialValue: 'all',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'defaultDate',
      title: 'Default Date (Optional, YYYY-MM-DD)',
      type: 'string',
      description: 'Leave blank to always open on today’s Oslo date.',
      validation: (rule) =>
        rule.custom((val) => (!val || isIsoDateString(val) ? true : 'Use YYYY-MM-DD format.')),
    }),
    defineField({
      name: 'showDatePicker',
      title: 'Show Date Picker & Day Pills',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'showAirportSwitcher',
      title: 'Allow Switching Norwegian Airport',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'showKathmanduLinks',
      title: 'Show Kathmandu (KTM) Second-Leg Status Links',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'note',
      title: 'Editorial Note (Optional)',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(320),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      airport: 'defaultAirport',
      preset: 'preset',
      date: 'defaultDate',
    },
    prepare({title, airport, preset, date}) {
      const presetLabel =
        preset === 'nepal-transit'
          ? 'Nepal transit hubs'
          : preset === 'custom'
            ? 'Custom routes'
            : 'All flights'
      return {
        title: title || `Avinor Live Flight Board (${airport || 'OSL'})`,
        subtitle: `${airport || 'OSL'} · ${presetLabel}${date ? ` · ${date}` : ' · Live date'}`,
      }
    },
  },
})

export const avinorFlightBoardBlockMember = defineArrayMember({
  type: 'avinorFlightBoard',
})
