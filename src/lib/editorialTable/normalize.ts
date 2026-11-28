export const MAX_TABLE_COLUMNS = 10
export const MAX_TABLE_ROWS = 100

export interface EditorialTableRowInput {
  _key?: unknown
  _type?: unknown
  cells?: unknown
}

export interface EditorialTableInput {
  _type?: unknown
  _key?: unknown
  title?: unknown
  caption?: unknown
  hasHeaderRow?: unknown
  emphasizeFirstColumn?: unknown
  rows?: unknown
}

export interface NormalizedEditorialTable {
  title?: string
  caption?: string
  hasHeaderRow: boolean
  emphasizeFirstColumn: boolean
  columnCount: number
  headerRow?: string[]
  bodyRows: string[][]
  idSuffix: string
}

export type TablePasteFormat = 'markdown' | 'tsv' | 'csv' | 'lines'

export interface ParsedTablePaste {
  rows: string[][]
  columnCount: number
  format: TablePasteFormat
  truncatedRows: boolean
  truncatedColumns: boolean
}

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const cleanText = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.replace(/\r\n?/g, '\n').trim()
  return trimmed.length > 0 ? trimmed : undefined
}

const cleanCell = (value: unknown): string => {
  if (typeof value === 'string') {
    return value.replace(/\r\n?/g, '\n').trim()
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }
  return ''
}

export const createEditorialTableIdSuffix = (input: unknown, index = 0): string => {
  const key = isRecord(input) && typeof input._key === 'string' ? input._key : ''
  return key.replace(/[^a-zA-Z0-9_-]/g, '') || `t${index}`
}

export const normalizeEditorialTable = (
  input: unknown,
  index = 0,
): NormalizedEditorialTable | undefined => {
  if (!isRecord(input)) return undefined
  if (!Array.isArray(input.rows)) return undefined

  const rawRows: string[][] = []
  for (const row of input.rows) {
    if (rawRows.length >= MAX_TABLE_ROWS) break
    if (!isRecord(row) || !Array.isArray(row.cells)) continue
    const cells = row.cells.slice(0, MAX_TABLE_COLUMNS).map(cleanCell)
    if (cells.some((cell) => cell.length > 0)) {
      rawRows.push(cells)
    }
  }

  if (rawRows.length === 0) return undefined

  let lastNonEmptyColumn = -1
  for (const row of rawRows) {
    for (let col = row.length - 1; col >= 0; col--) {
      if (row[col].length > 0) {
        if (col > lastNonEmptyColumn) lastNonEmptyColumn = col
        break
      }
    }
  }

  if (lastNonEmptyColumn < 0) return undefined

  const columnCount = Math.min(lastNonEmptyColumn + 1, MAX_TABLE_COLUMNS)
  const rectangularRows = rawRows.map((row) =>
    Array.from({length: columnCount}, (_, col) => row[col] ?? ''),
  )

  const hasHeaderRow = typeof input.hasHeaderRow === 'boolean' ? input.hasHeaderRow : true
  const emphasizeFirstColumn =
    typeof input.emphasizeFirstColumn === 'boolean' ? input.emphasizeFirstColumn : true

  const headerRow = hasHeaderRow ? rectangularRows[0] : undefined
  const bodyRows = hasHeaderRow ? rectangularRows.slice(1) : rectangularRows

  return {
    title: cleanText(input.title),
    caption: cleanText(input.caption),
    hasHeaderRow,
    emphasizeFirstColumn,
    columnCount,
    headerRow,
    bodyRows,
    idSuffix: createEditorialTableIdSuffix(input, index),
  }
}

const MARKDOWN_SEPARATOR_RE = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/

const splitMarkdownRow = (line: string): string[] => {
  const placeholder = '\u0000PIPE\u0000'
  const escaped = line.trim().replace(/\\\|/g, placeholder)
  const stripped = escaped.replace(/^\|/, '').replace(/\|$/, '')
  return stripped.split('|').map((cell) => cell.replaceAll(placeholder, '|').trim())
}

const parseCsvLine = (line: string): string[] => {
  const cells: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current.trim())
  return cells
}

export const parseTablePaste = (raw: string): ParsedTablePaste | undefined => {
  const normalized = raw.replace(/\r\n?/g, '\n').trim()
  if (!normalized) return undefined

  const lines = normalized
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0)

  if (lines.length === 0) return undefined

  let format: TablePasteFormat = 'lines'
  let parsedRows: string[][]

  const pipeLines = lines.filter((line) => line.includes('|')).length
  if (pipeLines >= Math.max(1, Math.ceil(lines.length * 0.6)) && lines.some((l) => l.includes('|'))) {
    format = 'markdown'
    parsedRows = lines
      .filter((line) => !MARKDOWN_SEPARATOR_RE.test(line))
      .map(splitMarkdownRow)
      .filter((cells) => cells.some((c) => c.length > 0))
  } else if (lines.some((line) => line.includes('\t'))) {
    format = 'tsv'
    parsedRows = lines
      .map((line) => line.split('\t').map((cell) => cell.trim()))
      .filter((cells) => cells.some((c) => c.length > 0))
  } else if (lines.length >= 2 && lines.every((line) => line.includes(','))) {
    format = 'csv'
    parsedRows = lines
      .map(parseCsvLine)
      .filter((cells) => cells.some((c) => c.length > 0))
  } else {
    format = 'lines'
    parsedRows = lines.map((line) => [line.trim()]).filter((cells) => cells[0].length > 0)
  }

  if (parsedRows.length === 0) return undefined

  const truncatedRows = parsedRows.length > MAX_TABLE_ROWS
  const slicedRows = parsedRows.slice(0, MAX_TABLE_ROWS)
  const rawMaxCols = Math.max(...slicedRows.map((row) => row.length))
  const truncatedColumns = rawMaxCols > MAX_TABLE_COLUMNS
  const columnCount = Math.min(Math.max(rawMaxCols, 1), MAX_TABLE_COLUMNS)

  const rows = slicedRows.map((row) =>
    Array.from({length: columnCount}, (_, idx) => row[idx] ?? ''),
  )

  return {
    rows,
    columnCount,
    format,
    truncatedRows,
    truncatedColumns,
  }
}
