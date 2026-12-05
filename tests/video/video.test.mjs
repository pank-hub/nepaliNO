import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {JSDOM} from 'jsdom'
import {transform} from 'esbuild'
import {evaluate, parse} from 'groq-js'
import {parseEmbeddedVideo, safeHttpsUrl, isFacebookUrl} from '../../src/lib/video/urls.ts'
import {
  NEWS_ARTICLE_BY_SLUG_QUERY,
  NEWS_ARTICLE_PREVIEW_BY_ID_QUERY,
  PUBLIC_INFORMATION_GUIDE_BY_SLUG_QUERY,
  PUBLIC_INFORMATION_GUIDE_PREVIEW_BY_ID_QUERY,
} from '../../src/lib/sanity/queries.ts'

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('supported YouTube URLs produce canonical player URLs without autoplay', () => {
  const youtube = 'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE'
  for (const url of [
    'https://youtube.com/watch?v=M7lc1UVf-VE',
    'https://www.youtube.com/watch?v=M7lc1UVf-VE&t=5',
    'https://m.youtube.com/shorts/M7lc1UVf-VE',
    'https://youtube.com/embed/M7lc1UVf-VE',
    'https://youtu.be/M7lc1UVf-VE',
  ]) assert.equal(parseEmbeddedVideo(url)?.playerUrl, youtube)
})

test('rejects malformed, unsupported and lookalike video URLs', () => {
  for (const url of [
    '<iframe src="https://youtube.com/embed/M7lc1UVf-VE"></iframe>',
    'http://youtube.com/watch?v=M7lc1UVf-VE',
    'https://youtube.com.evil.example/watch?v=M7lc1UVf-VE',
    'https://youtube.com@evil.example/watch?v=M7lc1UVf-VE',
    'https://evil.example/youtube.com/watch?v=M7lc1UVf-VE',
    'https://youtu.be/M7lc1UVf-VE/extra',
    'https://youtube.com/watch?v=short',
    'https://youtube.com/watch?v=M7lc1UVf-VE&v=M7lc1UVf-VE',
    'https://vimeo.com/123456',
    'https://www.vimeo.com/123456',
    'https://player.vimeo.com/video/123456',
    'https://vimeo.com/channels/staffpicks/12345',
    'https://vimeo.com/12345?h=privatehash',
    'https://player.vimeo.com/video/12345?h=privatehash',
    'https://player.vimeo.com/video/123/extra',
    'https://facebook.com/reel/123',
    'https://vimeo.com.evil.example/123',
    'javascript:alert(1)',
    'https://youtube.com\\@evil.example/watch?v=M7lc1UVf-VE',
  ]) assert.equal(parseEmbeddedVideo(url), undefined, url)
})

test('external links require HTTPS and Vimeo and Facebook are link-only', () => {
  for (const url of ['http://facebook.com/reel/1', 'https://u:p@facebook.com/reel/1', '//facebook.com/reel/1', 'https://example.com/\n']) {
    assert.equal(safeHttpsUrl(url), undefined, url)
  }
  for (const url of ['https://vimeo.com/123456', 'https://www.facebook.com/reel/123']) {
    assert.equal(safeHttpsUrl(url), url)
    assert.equal(parseEmbeddedVideo(url), undefined)
  }
  assert.equal(isFacebookUrl('https://www.facebook.com/reel/123'), true)
  assert.equal(isFacebookUrl('https://facebook.com.evil.example/reel/123'), false)
})

test('public and preview GROQ projections preserve video blocks', async () => {
  const body = [
    {_type: 'video', _key: 'v1', mode: 'embed', title: 'YouTube', embedUrl: 'https://youtu.be/M7lc1UVf-VE'},
    {_type: 'video', _key: 'v2', mode: 'link', title: 'Vimeo', linkUrl: 'https://vimeo.com/123456', cover: {asset: {_ref: 'image-example-100x100-jpg'}}},
    {_type: 'video', _key: 'v3', mode: 'link', title: 'Facebook', linkUrl: 'https://www.facebook.com/reel/123'},
  ]
  const dataset = [
    {_id: 'news1', _type: 'newsArticle', slug: {current: 'fixture'}, language: 'ne', publishedAt: '2020-01-01T00:00:00Z', body},
    {_id: 'guide1', _type: 'publicInformationGuide', slug: {current: 'fixture'}, language: 'ne', status: 'active', body},
  ]
  for (const [query, id] of [
    [NEWS_ARTICLE_BY_SLUG_QUERY, 'news1'],
    [NEWS_ARTICLE_PREVIEW_BY_ID_QUERY, 'news1'],
    [PUBLIC_INFORMATION_GUIDE_BY_SLUG_QUERY, 'guide1'],
    [PUBLIC_INFORMATION_GUIDE_PREVIEW_BY_ID_QUERY, 'guide1'],
  ]) {
    const result = await (await evaluate(parse(query), {dataset, params: {id, slug: 'fixture', language: 'ne'}})).get()
    assert.deepEqual(result.body, body)
  }
})

test('the actual client script loads a player only after activation and retains its link', async () => {
  const component = await read('../../src/components/content/Video.astro')
  const script = /<script>([\s\S]*?)<\/script>/.exec(component)?.[1]
  assert.ok(script)
  const {code} = await transform(script, {loader: 'ts', target: 'es2022'})
  const dom = new JSDOM(`
    <div><button data-video-load data-player-url="https://www.youtube-nocookie.com/embed/M7lc1UVf-VE" data-player-title="Example">Load</button></div>
    <a href="https://youtu.be/M7lc1UVf-VE">Watch</a>
  `, {runScripts: 'outside-only'})
  dom.window.eval(code)
  assert.equal(dom.window.document.querySelectorAll('iframe').length, 0)
  dom.window.document.querySelector('button').click()
  const frame = dom.window.document.querySelector('iframe')
  assert.equal(frame?.src, 'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE')
  assert.equal(frame?.title, 'Example')
  assert.equal(dom.window.document.querySelector('a')?.href, 'https://youtu.be/M7lc1UVf-VE')
  dom.window.close()
})

test('shared renderer and existing blocks are wired into both article views and preview', async () => {
  for (const path of ['../../src/components/articles/NewsArticleView.astro', '../../src/components/articles/GuideView.astro']) {
    const view = await read(path)
    for (const type of ['video', 'editorialTable', 'coalitionCalculator']) assert.match(view, new RegExp(`${type}:`))
  }
  for (const path of ['../../src/pages/preview/[lang]/news/[slug].astro', '../../src/pages/preview/[lang]/info/[slug].astro']) {
    assert.match(await read(path), /preview \/>/)
  }
  for (const path of ['../../sanity/schemaTypes/newsArticle.ts', '../../sanity/schemaTypes/publicInformationGuide.ts']) {
    const schema = await read(path)
    for (const type of ['videoBlockMember', 'editorialTableBlockMember', 'coalitionCalculatorBlockMember']) assert.match(schema, new RegExp(type))
  }
})
