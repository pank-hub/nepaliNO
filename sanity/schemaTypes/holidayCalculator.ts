import {defineArrayMember, defineField, defineType} from 'sanity'
import {getNorwegianRedDays} from '../../src/lib/holidayCalculator/normalize'

export const holidayCalculator = defineType({
  name: 'holidayCalculator',
  title: 'Holiday & Helligdag Calculator',
  type: 'object',
  fields: [
    defineField({
      name: 'year',
      title: 'Calendar Year',
      type: 'number',
      description: 'Norwegian public holiday calendar year (2024–2035). Defaults to 2027.',
      initialValue: 2027,
      validation: (rule) => rule.required().integer().min(2024).max(2035),
    }),
    defineField({
      name: 'defaultTab',
      title: 'Default Active Tab',
      type: 'string',
      options: {
        list: [
          {title: 'Holiday & Leave Planner (Calendar)', value: 'planner'},
          {title: 'Helligdag Pay & Supplement Calculator', value: 'pay'},
        ],
        layout: 'radio',
      },
      initialValue: 'planner',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'defaultAnnualLeaveDays',
      title: 'Default Annual Leave Budget (Days)',
      type: 'number',
      description: 'Standard Norwegian 5-week annual leave is 25 working days.',
      initialValue: 25,
      validation: (rule) => rule.integer().min(5).max(60),
    }),
    defineField({
      name: 'defaultHourlyWage',
      title: 'Default Hourly Wage (NOK)',
      type: 'number',
      description: 'Starting hourly wage shown in the pay calculator tab.',
      initialValue: 230,
      validation: (rule) => rule.min(50).max(5000),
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
      title: 'Intro Text (Optional)',
      type: 'string',
      description: 'Leave blank to use the standard localized intro for the selected year.',
      validation: (rule) => rule.max(320),
    }),
    defineField({
      name: 'sourceNote',
      title: 'Source & Legal Note (Optional)',
      type: 'string',
      description: 'Leave blank for the default Norwegian holiday law citation.',
      validation: (rule) => rule.max(320),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      year: 'year',
      defaultTab: 'defaultTab',
    },
    prepare({title, year, defaultTab}) {
      const y = typeof year === 'number' ? year : 2027
      const wdCount = getNorwegianRedDays(y).filter((d) => d.isWeekday).length
      const tabLabel = defaultTab === 'pay' ? 'Pay tab first' : 'Planner tab first'
      return {
        title: title || `Holiday & Helligdag Calculator (${y})`,
        subtitle: `${y} · ${wdCount} weekday red days · ${tabLabel}`,
      }
    },
  },
})

export const holidayCalculatorBlockMember = defineArrayMember({
  type: 'holidayCalculator',
})
