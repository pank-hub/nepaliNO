import {defineArrayMember, defineField, defineType} from 'sanity'

export const timelineMilestoneNode = defineType({
  name: 'timelineMilestoneNode',
  title: 'Timeline Milestone',
  type: 'object',
  fields: [
    defineField({
      name: 'time',
      title: 'Time / Date Label',
      type: 'string',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'title',
      title: 'Short Event Title',
      type: 'string',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'desc',
      title: 'Brief Detail (Optional)',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'tone',
      title: 'Status Dot Color',
      type: 'string',
      initialValue: 'neutral',
      options: {
        list: [
          {title: 'Neutral (Slate)', value: 'neutral'},
          {title: 'Open / Allowed (Green)', value: 'allowed'},
          {title: 'Highlight / Peak (Amber)', value: 'peak'},
          {title: 'Deadline / Cutoff (Red)', value: 'cutoff'},
        ],
        layout: 'radio',
      },
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'time'},
  },
})

export const comparisonSpecItem = defineType({
  name: 'comparisonSpecItem',
  title: 'Comparison Item',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Item Title',
      type: 'string',
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: 'detail',
      title: 'Explanation',
      type: 'string',
      validation: (rule) => rule.required().max(220),
    }),
    defineField({
      name: 'icon',
      title: 'Icon',
      type: 'string',
      initialValue: 'default',
      options: {
        list: [
          {title: 'Default Check / Cross', value: 'default'},
          {title: 'Battery / Box', value: 'battery'},
          {title: 'Sparkler / Star', value: 'sparkler'},
          {title: 'Safety Goggles', value: 'goggles'},
          {title: 'Tennstav / Wand', value: 'tennstav'},
          {title: 'Stick Rocket', value: 'rocket'},
          {title: 'Firecracker', value: 'cracker'},
          {title: 'Border / Customs', value: 'border'},
          {title: 'Relight / Flame', value: 'relight'},
          {title: 'Calendar / Deadline', value: 'calendar'},
          {title: 'Money / Kroner', value: 'money'},
          {title: 'Document / Permit', value: 'doc'},
        ],
      },
    }),
  ],
  preview: {
    select: {title: 'title', subtitle: 'detail'},
  },
})

export const timelineComparison = defineType({
  name: 'timelineComparison',
  title: 'Timeline & Do/Don’t Comparison',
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
      title: 'Block Headline',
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
      name: 'timelineTitle',
      title: 'Timeline Bar Heading (Optional)',
      type: 'string',
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: 'timelineBadge',
      title: 'Timeline Highlight Pill (Optional)',
      type: 'string',
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: 'timelineNodes',
      title: 'Timeline Milestones (Optional, 0–8)',
      type: 'array',
      of: [defineArrayMember({type: 'timelineMilestoneNode'})],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: 'allowedTitle',
      title: 'Left Column Heading (Allowed / Recommended)',
      type: 'string',
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: 'allowedItems',
      title: 'Allowed / Recommended Items (Optional)',
      type: 'array',
      of: [defineArrayMember({type: 'comparisonSpecItem'})],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: 'bannedTitle',
      title: 'Right Column Heading (Prohibited / Avoid)',
      type: 'string',
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: 'bannedItems',
      title: 'Prohibited / Avoid Items (Optional)',
      type: 'array',
      of: [defineArrayMember({type: 'comparisonSpecItem'})],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: 'source',
      title: 'Source Line (Optional)',
      type: 'string',
      validation: (rule) => rule.max(220),
    }),
  ],
  preview: {
    select: {title: 'title', nodes: 'timelineNodes'},
    prepare({title, nodes}) {
      const count = Array.isArray(nodes) ? nodes.length : 0
      return {
        title: title || 'Timeline & Comparison',
        subtitle:
          count > 0 ? `Timeline (${count} steps) & comparison` : 'Comparison block',
      }
    },
  },
})

export const timelineComparisonBlockMember = defineArrayMember({
  type: 'timelineComparison',
})
