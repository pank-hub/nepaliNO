import {defineArrayMember, defineField, defineType} from 'sanity'
import {EditorialTableInput} from '../components/EditorialTableInput'

type TableRowPreview = {cells?: unknown[]}

const hasMeaningfulCell = (rows: unknown): boolean =>
  Array.isArray(rows) &&
  rows.some(
    (row) =>
      typeof row === 'object' &&
      row !== null &&
      Array.isArray((row as TableRowPreview).cells) &&
      (row as TableRowPreview).cells!.some(
        (cell) => typeof cell === 'string' && cell.trim().length > 0,
      ),
  )

const firstRowSummary = (rows: unknown): string | undefined => {
  if (!Array.isArray(rows)) return undefined
  for (const row of rows as TableRowPreview[]) {
    if (!Array.isArray(row?.cells)) continue
    const labels = row.cells
      .map((cell) => (typeof cell === 'string' ? cell.trim() : ''))
      .filter(Boolean)
    if (labels.length > 0) return labels.join(' · ')
  }
  return undefined
}

export const editorialTable = defineType({
  name: 'editorialTable',
  title: 'Table',
  type: 'object',
  components: {input: EditorialTableInput},
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Optional heading shown above the table.',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'hasHeaderRow',
      title: 'First row is column header',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'emphasizeFirstColumn',
      title: 'Emphasize first column',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'rows',
      title: 'Rows',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'editorialTableRow',
          title: 'Row',
          fields: [
            defineField({
              name: 'cells',
              title: 'Cells',
              type: 'array',
              of: [defineArrayMember({type: 'string'})],
            }),
          ],
        }),
      ],
      validation: (rule) =>
        rule
          .required()
          .min(1)
          .custom((rows) =>
            hasMeaningfulCell(rows)
              ? true
              : 'Add at least one row with non-empty cell text.',
          ),
    }),
    defineField({
      name: 'caption',
      title: 'Note or source',
      type: 'string',
      description: 'Optional short note or source shown below the table.',
      validation: (rule) => rule.max(300),
    }),
  ],
  preview: {
    select: {title: 'title', rows: 'rows'},
    prepare({title, rows}) {
      const rowList = Array.isArray(rows) ? (rows as TableRowPreview[]) : []
      const colCount = rowList.reduce(
        (max, row) => Math.max(max, Array.isArray(row?.cells) ? row.cells.length : 0),
        0,
      )
      const summary = firstRowSummary(rows)
      return {
        title: title || summary || 'Empty table',
        subtitle:
          rowList.length > 0
            ? `Table · ${rowList.length} rows × ${colCount || 1} columns`
            : 'Table · no rows yet',
      }
    },
  },
})

// Shared array member so News and Guide bodies use one definition.
export const editorialTableBlockMember = defineArrayMember({type: 'editorialTable'})
