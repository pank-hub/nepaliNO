import {defineArrayMember, defineField, defineType} from 'sanity'

export const mythFlipCardItem = defineType({
  name: 'mythFlipCardItem',
  title: 'Scenario / Myth Card',
  type: 'object',
  fields: [
    defineField({
      name: 'question',
      title: 'Question / Common Misconception',
      type: 'string',
      validation: (rule) => rule.required().max(180),
    }),
    defineField({
      name: 'verdictTone',
      title: 'Verdict Tone',
      type: 'string',
      initialValue: 'no',
      options: {
        list: [
          {title: 'Allowed / True (Green)', value: 'yes'},
          {title: 'Not Allowed / False (Red)', value: 'no'},
          {title: 'Depends / Partial (Amber)', value: 'depends'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'verdictLabel',
      title: 'Short Verdict Badge',
      type: 'string',
      validation: (rule) => rule.required().max(50),
    }),
    defineField({
      name: 'explanation',
      title: 'Explanation',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(360),
    }),
  ],
  preview: {
    select: {title: 'question', subtitle: 'verdictLabel'},
  },
})

export const mythFlipCards = defineType({
  name: 'mythFlipCards',
  title: 'Myth / Scenario Cards',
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
      title: 'Instruction Subtitle (Optional)',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'cards',
      title: 'Cards',
      type: 'array',
      of: [defineArrayMember({type: 'mythFlipCardItem'})],
      validation: (rule) => rule.required().min(2).max(8),
    }),
  ],
  preview: {
    select: {title: 'title', cards: 'cards'},
    prepare({title, cards}) {
      const count = Array.isArray(cards) ? cards.length : 0
      return {
        title: title || 'Myth / Scenario Cards',
        subtitle: `Myth Cards · ${count} items`,
      }
    },
  },
})

export const mythFlipCardsBlockMember = defineArrayMember({
  type: 'mythFlipCards',
})
