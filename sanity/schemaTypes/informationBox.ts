import {defineArrayMember, defineField, defineType} from 'sanity'

export const informationBoxVariants = [
  {title: 'Important information', value: 'important'},
  {title: 'Attention / warning', value: 'attention'},
  {title: 'Useful tip', value: 'tip'},
  {title: 'Key fact', value: 'fact'},
]

type PreviewBlock = {_type?: string; children?: {text?: string}[]}

const firstPlainText = (body: unknown): string | undefined => {
  if (!Array.isArray(body)) return undefined
  for (const block of body as PreviewBlock[]) {
    const text = block?._type === 'block' ? block.children?.map((child) => child.text ?? '').join('') : ''
    if (text?.trim()) return text.trim()
  }
  return undefined
}

export const informationBox = defineType({
  name: 'informationBox',
  title: 'Information box',
  type: 'object',
  fields: [
    defineField({
      name: 'variant',
      title: 'Type of box',
      type: 'string',
      options: {list: informationBoxVariants, layout: 'radio'},
      initialValue: 'important',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description:
        'Optional. Write in the document language. The type label (for example “Important information”) is always shown automatically.',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'image',
      title: 'Photo (optional)',
      type: 'image',
      description:
        'Optional portrait or contextual photo shown inside the box (for example, a person or institution being explained).',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          description: 'Describe the image for accessibility and search engines.',
          validation: (rule) =>
            rule.custom((alt, context) => {
              const parent = context.parent as {asset?: unknown} | undefined
              if (parent?.asset && (typeof alt !== 'string' || !alt.trim())) {
                return 'Alternative text is required when a photo is attached.'
              }
              return true
            }),
        }),
        defineField({
          name: 'caption',
          title: 'Caption',
          type: 'string',
        }),
        defineField({
          name: 'credit',
          title: 'Image Credit',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Content',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [
            {title: 'Bullet', value: 'bullet'},
            {title: 'Numbered', value: 'number'},
          ],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
            ],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                      rule.uri({scheme: ['http', 'https'], allowRelative: true}),
                  }),
                ],
              },
            ],
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {title: 'title', body: 'body', media: 'image'},
    prepare({title, body, media}) {
      return {
        title: title || firstPlainText(body) || 'Empty information box',
        media,
      }
    },
  },
})

// Shared array member so News and Guide bodies use one definition.
export const informationBoxBlockMember = defineArrayMember({type: 'informationBox'})
