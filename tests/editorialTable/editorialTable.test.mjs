import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {
  MAX_TABLE_COLUMNS,
  MAX_TABLE_ROWS,
  normalizeEditorialTable,
  parseTablePaste,
} from '../../src/lib/editorialTable/normalize.ts'

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')

const makeTable = (overrides = {}) => ({
  _type: 'editorialTable',
  _key: 'tbl-1',
  hasHeaderRow: true,
  emphasizeFirstColumn: true,
  rows: [
    {_key: 'r1', _type: 'editorialTableRow', cells: ['कामको क्षेत्र', 'नियमन गरिएका पदहरू']},
    {
      _key: 'r2',
      _type: 'editorialTableRow',
      cells: ['चिकित्सा र मानसिक स्वास्थ्य', 'चिकित्सक (lege), क्लिनिकल मनोवैज्ञानिक (psykolog)'],
    },
    {_key: 'r3', _type: 'editorialTableRow', cells: ['दन्त सेवा', 'दन्त चिकित्सक (tannlege)']},
  ],
  ...overrides,
})

test('normalizes a 2-column table with header row and emphasized first column', () => {
  const result = normalizeEditorialTable(makeTable())
  assert.ok(result)
  assert.equal(result.hasHeaderRow, true)
  assert.equal(result.emphasizeFirstColumn, true)
  assert.equal(result.columnCount, 2)
  assert.deepEqual(result.headerRow, ['कामको क्षेत्र', 'नियमन गरिएका पदहरू'])
  assert.equal(result.bodyRows.length, 2)
  assert.deepEqual(result.bodyRows[0], [
    'चिकित्सा र मानसिक स्वास्थ्य',
    'चिकित्सक (lege), क्लिनिकल मनोवैज्ञानिक (psykolog)',
  ])
})

test('supports headerless tables and non-emphasized first column', () => {
  const result = normalizeEditorialTable(
    makeTable({hasHeaderRow: false, emphasizeFirstColumn: false}),
  )
  assert.ok(result)
  assert.equal(result.hasHeaderRow, false)
  assert.equal(result.emphasizeFirstColumn, false)
  assert.equal(result.headerRow, undefined)
  assert.equal(result.bodyRows.length, 3)
})

test('pads ragged rows and drops empty rows and trailing empty columns', () => {
  const result = normalizeEditorialTable(
    makeTable({
      rows: [
        {cells: ['Col A', 'Col B', '   ']},
        {cells: ['   ', '']},
        {cells: ['Only first']},
        {cells: ['A2', 'B2', '']},
      ],
    }),
  )
  assert.ok(result)
  assert.equal(result.columnCount, 2)
  assert.deepEqual(result.headerRow, ['Col A', 'Col B'])
  assert.deepEqual(result.bodyRows, [
    ['Only first', ''],
    ['A2', 'B2'],
  ])
})

test('missing, malformed or all-empty tables render nothing', () => {
  for (const input of [
    null,
    undefined,
    'text',
    {},
    makeTable({rows: []}),
    makeTable({rows: [{cells: ['   ', '']}]}),
    makeTable({rows: [{cells: []}]}),
  ]) {
    assert.equal(normalizeEditorialTable(input), undefined)
  }
})

test('trims optional title and caption and sanitizes idSuffix', () => {
  const result = normalizeEditorialTable(
    makeTable({_key: 'a b<c', title: '  Title  ', caption: '   '}),
    4,
  )
  assert.ok(result)
  assert.equal(result.title, 'Title')
  assert.equal(result.caption, undefined)
  assert.equal(result.idSuffix, 'abc')

  const fallback = normalizeEditorialTable(makeTable({_key: undefined}), 4)
  assert.equal(fallback.idSuffix, 't4')
})

test('enforces row and column upper bounds', () => {
  const wideRows = [
    {cells: Array.from({length: MAX_TABLE_COLUMNS + 4}, (_, i) => `C${i + 1}`)},
  ]
  const wide = normalizeEditorialTable(makeTable({rows: wideRows}))
  assert.equal(wide.columnCount, MAX_TABLE_COLUMNS)

  const tallRows = Array.from({length: MAX_TABLE_ROWS + 10}, (_, i) => ({
    cells: [`R${i + 1}`, 'val'],
  }))
  const tall = normalizeEditorialTable(makeTable({rows: tallRows}))
  assert.equal(tall.bodyRows.length + 1, MAX_TABLE_ROWS)
})

test('parseTablePaste parses Markdown pipe tables, TSV, CSV and lines', () => {
  const md = parseTablePaste(`
| कामको क्षेत्र | नियमन गरिएका पदहरू |
| :--- | :--- |
| दन्त सेवा | दन्त चिकित्सक (tannlege), दन्त प्राविधिक |
| फार्मेसी | फार्मासिस्ट \\| प्राविधिक |
`)
  assert.ok(md)
  assert.equal(md.format, 'markdown')
  assert.equal(md.columnCount, 2)
  assert.deepEqual(md.rows, [
    ['कामको क्षेत्र', 'नियमन गरिएका पदहरू'],
    ['दन्त सेवा', 'दन्त चिकित्सक (tannlege), दन्त प्राविधिक'],
    ['फार्मेसी', 'फार्मासिस्ट | प्राविधिक'],
  ])

  const tsv = parseTablePaste('Area\tRole\nHealth\tNurse')
  assert.equal(tsv.format, 'tsv')
  assert.deepEqual(tsv.rows, [
    ['Area', 'Role'],
    ['Health', 'Nurse'],
  ])

  const csv = parseTablePaste('"Area, Primary",Role\nHealth,"Nurse, RN"')
  assert.equal(csv.format, 'csv')
  assert.deepEqual(csv.rows, [
    ['Area, Primary', 'Role'],
    ['Health', 'Nurse, RN'],
  ])

  assert.equal(parseTablePaste('   \n  '), undefined)
})

test('schema is registered and wired in News, Guides, and Astro renderers', async () => {
  const schemaIndex = await read('../../sanity/schemaTypes/index.ts')
  assert.match(schemaIndex, /editorialTable,/)

  const schema = await read('../../sanity/schemaTypes/editorialTable.ts')
  assert.match(schema, /input:\s*EditorialTableInput/)

  for (const file of ['newsArticle', 'publicInformationGuide']) {
    const source = await read(`../../sanity/schemaTypes/${file}.ts`)
    assert.match(source, /editorialTableBlockMember,/, file)
  }

  for (const view of ['NewsArticleView', 'GuideView']) {
    const source = await read(`../../src/components/articles/${view}.astro`)
    assert.match(source, /editorialTable:\s*language === 'ne'/, view)
    assert.match(source, /_type:\s*'editorialTable'/, view)
  }
})

test('EditorialTable component inherits typography and uses accessible table semantics', async () => {
  const component = await read('../../src/components/content/EditorialTable.astro')
  assert.match(component, /font-family:\s*inherit/)
  assert.match(component, /font-size:\s*inherit/)
  assert.match(component, /scope="col"/)
  assert.match(component, /scope="row"/)
  assert.match(component, /overflow-x:\s*auto/)
})
