import {defineArrayMember, defineField, defineType} from 'sanity'
import {parseEmbeddedVideo, safeHttpsUrl} from '../../src/lib/video/urls'

type VideoParent = {mode?: string}

export const video = defineType({
  name: 'video',
  title: 'Video',
  type: 'object',
  fields: [
    defineField({
      name: 'mode',
      title: 'Video type',
      type: 'string',
      options: {layout: 'radio', list: [
        {title: 'Embed a YouTube video', value: 'embed'},
        {title: 'Link to a video', value: 'link'},
      ]},
      initialValue: 'embed',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Descriptive title',
      type: 'string',
      description: 'Describe the video in the article language.',
      validation: (rule) => rule.required().max(160).custom((value) =>
        typeof value === 'string' && value.trim() ? true : 'Enter a descriptive title.',
      ),
    }),
    defineField({
      name: 'embedUrl',
      title: 'YouTube URL',
      type: 'url',
      description: 'Use a YouTube watch, youtu.be, Shorts or embed URL. For Vimeo, Facebook and other providers, choose Link to a video. Do not paste iframe HTML.',
      hidden: ({parent}) => (parent as VideoParent | undefined)?.mode !== 'embed',
      validation: (rule) => rule.custom((value, context) =>
        (context.parent as VideoParent | undefined)?.mode !== 'embed' || parseEmbeddedVideo(value)
          ? true
          : 'Enter a supported HTTPS YouTube video URL.',
      ),
    }),
    defineField({
      name: 'linkUrl',
      title: 'Video link',
      type: 'url',
      description: 'Use an HTTPS link for Vimeo, Facebook videos and Reels, or any other provider. These videos are not embedded.',
      hidden: ({parent}) => (parent as VideoParent | undefined)?.mode !== 'link',
      validation: (rule) => rule.custom((value, context) =>
        (context.parent as VideoParent | undefined)?.mode !== 'link' || safeHttpsUrl(value)
          ? true
          : 'Enter a valid HTTPS URL without credentials.',
      ),
    }),
    defineField({
      name: 'cover',
      title: 'Cover image (optional)',
      type: 'image',
      description: 'Optional editor-supplied cover for the external link. Uploaded images are public even in drafts.',
      hidden: ({parent}) => (parent as VideoParent | undefined)?.mode !== 'link',
    }),
  ],
  preview: {
    select: {title: 'title', mode: 'mode', media: 'cover'},
    prepare({title, mode, media}) {
      return {title: title || 'Untitled video', subtitle: `Video · ${mode || 'choose a type'}`, media}
    },
  },
})

export const videoBlockMember = defineArrayMember({type: 'video'})
