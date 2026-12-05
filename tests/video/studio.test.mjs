import assert from 'node:assert/strict'
import test from 'node:test'
import {video} from '../../sanity/schemaTypes/video.ts'

const field = (name) => video.fields.find((item) => item.name === name)
const customValidator = (name) => {
  let validator
  field(name).validation({custom(fn) { validator = fn; return this }})
  return validator
}

test('Studio offers only YouTube embed and external link modes', () => {
  assert.deepEqual(field('mode').options.list.map(({value}) => value), ['embed', 'link'])
  assert.equal(field('clip'), undefined)
  assert.equal(field('captions'), undefined)
})

test('Studio validates only the URL field for the selected mode', () => {
  const embed = customValidator('embedUrl')
  const link = customValidator('linkUrl')
  assert.equal(embed('https://youtu.be/M7lc1UVf-VE', {parent: {mode: 'embed'}}), true)
  assert.match(embed('https://vimeo.com/123', {parent: {mode: 'embed'}}), /YouTube/)
  assert.equal(embed('https://vimeo.com/123', {parent: {mode: 'link'}}), true)
  assert.equal(link('https://vimeo.com/123', {parent: {mode: 'link'}}), true)
  assert.equal(link('https://facebook.com/reel/123', {parent: {mode: 'link'}}), true)
  assert.match(link('http://facebook.com/reel/123', {parent: {mode: 'link'}}), /HTTPS/)
  assert.equal(link(undefined, {parent: {mode: 'embed'}}), true)
})
