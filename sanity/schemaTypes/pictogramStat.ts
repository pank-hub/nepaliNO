import {defineArrayMember, defineField, defineType} from 'sanity'
import {ALLOWED_PICTOGRAM_COLORS} from '../../src/lib/editorialBlocks/normalize'

const COLOR_OPTIONS = ALLOWED_PICTOGRAM_COLORS.map((token) => ({
  title: token.charAt(0).toUpperCase() + token.slice(1),
  value: token,
}))

export const pictogramStatGroup = defineType({
  name: 'pictogramStatGroup',
  title: 'Pictogram Group',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Legend Label',
      type: 'string',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'count',
      title: 'Number of Units',
      type: 'number',
      validation: (rule) => rule.required().integer().min(1).max(30),
    }),
    defineField({
      name: 'color',
      title: 'Color Token',
      type: 'string',
      initialValue: 'crimson',
      options: {list: COLOR_OPTIONS},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'unitTags',
      title: 'Optional Per-Unit Labels (in order)',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      description:
        'Optional short tags shown under the first N icons in this group.',
    }),
  ],
  preview: {
    select: {title: 'label', count: 'count', color: 'color'},
    prepare({title, count, color}) {
      return {
        title: `${title || 'Group'} (${count ?? 0})`,
        subtitle: color || 'crimson',
      }
    },
  },
})

export const pictogramStatCallout = defineType({
  name: 'pictogramStatCallout',
  title: 'Secondary Callout Stat',
  type: 'object',
  fields: [
    defineField({
      name: 'value',
      title: 'Stat Value',
      type: 'string',
      validation: (rule) => rule.required().max(32),
    }),
    defineField({
      name: 'label',
      title: 'Short Context Label',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
  ],
  preview: {
    select: {title: 'value', subtitle: 'label'},
  },
})

export const pictogramStat = defineType({
  name: 'pictogramStat',
  title: 'Pictogram Stat Graphic',
  type: 'object',
  fields: [
    defineField({
      name: 'kicker',
      title: 'Kicker Badge (Optional)',
      type: 'string',
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: 'title',
      title: 'Graphic Headline',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'subtitle',
      title: 'Short Subtitle (Optional)',
      type: 'string',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'unitCaption',
      title: 'Unit Meaning Caption (Optional)',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'iconType',
      title: 'Unit Icon Shape',
      type: 'string',
      initialValue: 'person',
      options: {
        list: [
          {title: 'Person', value: 'person'},
          {title: 'Eye (Vision / Injury)', value: 'eye'},
          {title: 'Home (Housing / Property)', value: 'home'},
          {title: 'Car (Traffic / Transport)', value: 'car'},
          {title: 'Shield (Safety / Rights)', value: 'shield'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'overlayBadge',
      title: 'Corner Overlay Badge on Every Unit',
      type: 'string',
      initialValue: 'none',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'No Safety Glasses (Crossed)', value: 'no-glasses'},
          {title: 'Warning Exclamation', value: 'alert'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'groups',
      title: 'Data Groups (Total <= 30 units)',
      type: 'array',
      of: [defineArrayMember({type: 'pictogramStatGroup'})],
      validation: (rule) => rule.required().min(1).max(5),
    }),
    defineField({
      name: 'highlightValue',
      title: 'Big Highlight Figure (Dark Card)',
      type: 'string',
      validation: (rule) => rule.required().max(32),
    }),
    defineField({
      name: 'highlightTitle',
      title: 'Highlight Card Title',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: 'highlightNote',
      title: 'Highlight Card Explanation (Optional)',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(260),
    }),
    defineField({
      name: 'callouts',
      title: 'Bottom Mini Callout Cards (Optional, max 2)',
      type: 'array',
      of: [defineArrayMember({type: 'pictogramStatCallout'})],
      validation: (rule) => rule.max(2),
    }),
    defineField({
      name: 'source',
      title: 'Source Line (Optional)',
      type: 'string',
      validation: (rule) => rule.max(220),
    }),
  ],
  preview: {
    select: {title: 'title', val: 'highlightValue'},
    prepare({title, val}) {
      return {
        title: title || 'Pictogram Stat',
        subtitle: val ? `Pictogram · ${val}` : 'Pictogram Stat Graphic',
      }
    },
  },
})

export const pictogramStatBlockMember = defineArrayMember({
  type: 'pictogramStat',
})
