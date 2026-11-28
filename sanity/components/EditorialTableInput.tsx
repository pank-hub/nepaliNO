import {Badge, Box, Button, Card, Checkbox, Flex, Stack, Text, TextArea, TextInput} from '@sanity/ui'
import {useCallback, useMemo, useState} from 'react'
import {PatchEvent, set, unset, type ObjectInputProps} from 'sanity'

import {
  MAX_TABLE_COLUMNS,
  MAX_TABLE_ROWS,
  parseTablePaste,
  type EditorialTableInput as EditorialTableValue,
} from '../../src/lib/editorialTable/normalize'

interface StudioTableRow {
  _key: string
  _type: 'editorialTableRow'
  cells: string[]
}

const randomKey = () => Math.random().toString(36).slice(2, 10)

const createRow = (cells: string[], key?: string): StudioTableRow => ({
  _key: key || `row-${randomKey()}`,
  _type: 'editorialTableRow',
  cells,
})

const STARTER_ROWS: StudioTableRow[] = [
  createRow(['', ''], 'starter-1'),
  createRow(['', ''], 'starter-2'),
  createRow(['', ''], 'starter-3'),
]

export function EditorialTableInput(props: ObjectInputProps) {
  const {value, onChange, readOnly} = props
  const block = (value ?? {}) as EditorialTableValue

  const title = typeof block.title === 'string' ? block.title : ''
  const caption = typeof block.caption === 'string' ? block.caption : ''
  const hasHeaderRow = typeof block.hasHeaderRow === 'boolean' ? block.hasHeaderRow : true
  const emphasizeFirstColumn =
    typeof block.emphasizeFirstColumn === 'boolean' ? block.emphasizeFirstColumn : true

  const savedRows = useMemo<StudioTableRow[]>(() => {
    if (!Array.isArray(block.rows) || block.rows.length === 0) return []
    const raw = block.rows.map((row, idx) => {
      const cells = Array.isArray((row as {cells?: unknown})?.cells)
        ? ((row as {cells: unknown[]}).cells.map((c) => (typeof c === 'string' ? c : '')))
        : ['']
      const key =
        typeof (row as {_key?: unknown})?._key === 'string' && (row as {_key: string})._key
          ? (row as {_key: string})._key
          : `row-${idx}-${randomKey()}`
      return createRow(cells, key)
    })
    const maxCols = Math.min(
      Math.max(1, ...raw.map((r) => r.cells.length)),
      MAX_TABLE_COLUMNS,
    )
    return raw.map((r) => ({
      ...r,
      cells: Array.from({length: maxCols}, (_, c) => r.cells[c] ?? ''),
    }))
  }, [block.rows])

  const displayRows = savedRows.length > 0 ? savedRows : STARTER_ROWS
  const columnCount = displayRows[0]?.cells.length ?? 2

  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [pasteStatus, setPasteStatus] = useState<string | null>(null)
  const [pasteError, setPasteError] = useState<string | null>(null)

  const commitRows = useCallback(
    (nextRows: StudioTableRow[]) => {
      if (nextRows.length === 0) {
        onChange(PatchEvent.from(unset(['rows'])))
        return
      }
      const patches = [
        set(nextRows, ['rows']),
        ...(typeof block.hasHeaderRow !== 'boolean' ? [set(hasHeaderRow, ['hasHeaderRow'])] : []),
        ...(typeof block.emphasizeFirstColumn !== 'boolean'
          ? [set(emphasizeFirstColumn, ['emphasizeFirstColumn'])]
          : []),
      ]
      onChange(PatchEvent.from(patches))
    },
    [block.emphasizeFirstColumn, block.hasHeaderRow, emphasizeFirstColumn, hasHeaderRow, onChange],
  )

  const updateCell = (rowIndex: number, colIndex: number, nextValue: string) => {
    if (readOnly) return
    const nextRows = displayRows.map((row, rIdx) =>
      rIdx === rowIndex
        ? createRow(
            row.cells.map((cell, cIdx) => (cIdx === colIndex ? nextValue : cell)),
            row._key,
          )
        : row,
    )
    commitRows(nextRows)
  }

  const addRow = () => {
    if (readOnly || displayRows.length >= MAX_TABLE_ROWS) return
    commitRows([...displayRows, createRow(Array.from({length: columnCount}, () => ''))])
  }

  const removeRow = (rowIndex: number) => {
    if (readOnly || displayRows.length <= 1) return
    commitRows(displayRows.filter((_, idx) => idx !== rowIndex))
  }

  const moveRow = (rowIndex: number, delta: -1 | 1) => {
    if (readOnly) return
    const target = rowIndex + delta
    if (target < 0 || target >= displayRows.length) return
    const copy = [...displayRows]
    const [moved] = copy.splice(rowIndex, 1)
    copy.splice(target, 0, moved)
    commitRows(copy)
  }

  const addColumn = () => {
    if (readOnly || columnCount >= MAX_TABLE_COLUMNS) return
    commitRows(displayRows.map((row) => createRow([...row.cells, ''], row._key)))
  }

  const removeColumn = (colIndex: number) => {
    if (readOnly || columnCount <= 1) return
    commitRows(
      displayRows.map((row) =>
        createRow(
          row.cells.filter((_, idx) => idx !== colIndex),
          row._key,
        ),
      ),
    )
  }

  const applyPaste = () => {
    if (readOnly) return
    setPasteError(null)
    setPasteStatus(null)
    const parsed = parseTablePaste(pasteText)
    if (!parsed) {
      setPasteError('Paste a Markdown table, Excel/Google Sheets cells, or CSV rows first.')
      return
    }
    const nextRows = parsed.rows.map((cells) => createRow(cells))
    commitRows(nextRows)
    const formatLabel =
      parsed.format === 'markdown'
        ? 'Markdown'
        : parsed.format === 'tsv'
          ? 'Spreadsheet / TSV'
          : parsed.format === 'csv'
            ? 'CSV'
            : 'Lines'
    const warnings = [
      parsed.truncatedRows ? `trimmed to ${MAX_TABLE_ROWS} rows` : null,
      parsed.truncatedColumns ? `trimmed to ${MAX_TABLE_COLUMNS} columns` : null,
    ].filter(Boolean)
    setPasteStatus(
      `Imported ${parsed.rows.length} rows × ${parsed.columnCount} columns (${formatLabel})${
        warnings.length ? ` — ${warnings.join(', ')}` : ''
      }.`,
    )
    setPasteText('')
    setPasteOpen(false)
  }

  const updateStringField = (field: 'title' | 'caption', nextVal: string) => {
    if (readOnly) return
    onChange(PatchEvent.from(nextVal.trim() ? set(nextVal, [field]) : unset([field])))
  }

  const toggleBooleanField = (field: 'hasHeaderRow' | 'emphasizeFirstColumn', checked: boolean) => {
    if (readOnly) return
    onChange(PatchEvent.from(set(checked, [field])))
  }

  return (
    <Stack space={4}>
      <Card padding={3} radius={2} border tone="transparent">
        <Stack space={3}>
          <Flex align="center" justify="space-between" wrap="wrap" gap={2}>
            <Flex align="center" gap={2}>
              <Text size={1} weight="semibold">
                Table Editor
              </Text>
              <Badge tone="primary">
                {displayRows.length} × {columnCount}
              </Badge>
            </Flex>
            <Flex gap={2} wrap="wrap">
              <Button
                text={pasteOpen ? 'Close paste import' : 'Paste Markdown / Excel'}
                mode="ghost"
                tone="primary"
                disabled={readOnly}
                onClick={() => {
                  setPasteOpen((prev) => !prev)
                  setPasteError(null)
                }}
              />
              <Button
                text="+ Column"
                mode="ghost"
                disabled={readOnly || columnCount >= MAX_TABLE_COLUMNS}
                onClick={addColumn}
              />
              <Button
                text="+ Row"
                mode="ghost"
                disabled={readOnly || displayRows.length >= MAX_TABLE_ROWS}
                onClick={addRow}
              />
            </Flex>
          </Flex>

          {pasteOpen && (
            <Card padding={3} radius={2} border tone="primary">
              <Stack space={3}>
                <Text size={1} weight="semibold">
                  Paste table from ChatGPT, Markdown, Excel, or Google Sheets
                </Text>
                <Text size={1} muted>
                  Replacing the current grid with pasted rows. Markdown pipe separators (| --- |) are
                  stripped automatically.
                </Text>
                <TextArea
                  rows={6}
                  value={pasteText}
                  readOnly={readOnly}
                  placeholder={
                    '| कामको क्षेत्र | नियमन गरिएका पदहरू |\n| --- | --- |\n| चिकित्सा र मानसिक स्वास्थ्य | चिकित्सक (lege), क्लिनिकल मनोवैज्ञानिक (psykolog) |'
                  }
                  onChange={(e) => setPasteText(e.currentTarget.value)}
                />
                {pasteError && (
                  <Text size={1} style={{color: 'var(--card-badge-critical-fg-color, #b42318)'}}>
                    {pasteError}
                  </Text>
                )}
                <Flex gap={2}>
                  <Button
                    text="Apply to table"
                    tone="primary"
                    disabled={readOnly || !pasteText.trim()}
                    onClick={applyPaste}
                  />
                  <Button
                    text="Cancel"
                    mode="ghost"
                    onClick={() => {
                      setPasteOpen(false)
                      setPasteError(null)
                    }}
                  />
                </Flex>
              </Stack>
            </Card>
          )}

          {pasteStatus && (
            <Card padding={2} radius={2} tone="positive">
              <Text size={1}>{pasteStatus}</Text>
            </Card>
          )}

          <Box>
            <Stack space={2}>
              <Text size={1} weight="medium">
                Table heading (optional)
              </Text>
              <TextInput
                value={title}
                readOnly={readOnly}
                placeholder="Optional title shown above the table"
                onChange={(e) => updateStringField('title', e.currentTarget.value)}
              />
            </Stack>
          </Box>

          <Flex gap={4} wrap="wrap">
            <Flex align="center" gap={2}>
              <Checkbox
                id="editorial-table-header-row"
                checked={hasHeaderRow}
                disabled={readOnly}
                onChange={(e) => toggleBooleanField('hasHeaderRow', e.currentTarget.checked)}
              />
              <label htmlFor="editorial-table-header-row">
                <Text size={1}>First row is column header</Text>
              </label>
            </Flex>
            <Flex align="center" gap={2}>
              <Checkbox
                id="editorial-table-emphasize-col"
                checked={emphasizeFirstColumn}
                disabled={readOnly}
                onChange={(e) =>
                  toggleBooleanField('emphasizeFirstColumn', e.currentTarget.checked)
                }
              />
              <label htmlFor="editorial-table-emphasize-col">
                <Text size={1}>Emphasize first column (bold row labels)</Text>
              </label>
            </Flex>
          </Flex>

          <Box style={{overflowX: 'auto'}}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: `${Math.max(columnCount * 170 + 120, 420)}px`,
              }}
            >
              <thead>
                <tr>
                  <th
                    style={{
                      width: '72px',
                      padding: '6px 4px',
                      textAlign: 'left',
                      borderBottom: '1px solid var(--card-border-color, #dfe3e8)',
                    }}
                  >
                    <Text size={0} muted>
                      Row
                    </Text>
                  </th>
                  {Array.from({length: columnCount}, (_, colIdx) => (
                    <th
                      key={`col-head-${colIdx}`}
                      style={{
                        padding: '6px 6px',
                        textAlign: 'left',
                        borderBottom: '1px solid var(--card-border-color, #dfe3e8)',
                      }}
                    >
                      <Flex align="center" justify="space-between" gap={1}>
                        <Text size={0} muted weight="semibold">
                          Col {colIdx + 1}
                          {emphasizeFirstColumn && colIdx === 0 && columnCount > 1
                            ? ' (label)'
                            : ''}
                        </Text>
                        {columnCount > 1 && (
                          <Button
                            text="×"
                            mode="bleed"
                            padding={1}
                            fontSize={0}
                            tone="critical"
                            title={`Remove column ${colIdx + 1}`}
                            disabled={readOnly}
                            onClick={() => removeColumn(colIdx)}
                          />
                        )}
                      </Flex>
                    </th>
                  ))}
                  <th
                    style={{
                      width: '96px',
                      padding: '6px 4px',
                      borderBottom: '1px solid var(--card-border-color, #dfe3e8)',
                    }}
                  />
                </tr>
              </thead>
              <tbody>
                {displayRows.map((row, rowIdx) => {
                  const isHeader = hasHeaderRow && rowIdx === 0
                  return (
                    <tr
                      key={row._key}
                      style={{
                        background: isHeader
                          ? 'var(--card-bg2-color, rgba(0, 0, 0, 0.03))'
                          : 'transparent',
                      }}
                    >
                      <td
                        style={{
                          padding: '6px 4px',
                          verticalAlign: 'top',
                          borderBottom: '1px solid var(--card-border-color, #dfe3e8)',
                        }}
                      >
                        <Box paddingTop={2}>
                          {isHeader ? (
                            <Badge tone="primary">Header</Badge>
                          ) : (
                            <Text size={1} muted>
                              {hasHeaderRow ? rowIdx : rowIdx + 1}
                            </Text>
                          )}
                        </Box>
                      </td>
                      {row.cells.map((cell, colIdx) => (
                        <td
                          key={`${row._key}-${colIdx}`}
                          style={{
                            padding: '6px 4px',
                            verticalAlign: 'top',
                            borderBottom: '1px solid var(--card-border-color, #dfe3e8)',
                          }}
                        >
                          <TextArea
                            rows={2}
                            value={cell}
                            readOnly={readOnly}
                            aria-label={
                              isHeader
                                ? `Header column ${colIdx + 1}`
                                : `Row ${hasHeaderRow ? rowIdx : rowIdx + 1}, column ${colIdx + 1}`
                            }
                            placeholder={isHeader ? `Header ${colIdx + 1}` : 'Cell text'}
                            style={{
                              fontWeight:
                                isHeader || (emphasizeFirstColumn && colIdx === 0 && columnCount > 1)
                                  ? 600
                                  : 400,
                            }}
                            onChange={(e) => updateCell(rowIdx, colIdx, e.currentTarget.value)}
                          />
                        </td>
                      ))}
                      <td
                        style={{
                          padding: '6px 4px',
                          verticalAlign: 'top',
                          borderBottom: '1px solid var(--card-border-color, #dfe3e8)',
                        }}
                      >
                        <Flex gap={1} justify="flex-end">
                          <Button
                            text="↑"
                            mode="bleed"
                            padding={2}
                            fontSize={1}
                            title="Move row up"
                            disabled={readOnly || rowIdx === 0}
                            onClick={() => moveRow(rowIdx, -1)}
                          />
                          <Button
                            text="↓"
                            mode="bleed"
                            padding={2}
                            fontSize={1}
                            title="Move row down"
                            disabled={readOnly || rowIdx === displayRows.length - 1}
                            onClick={() => moveRow(rowIdx, 1)}
                          />
                          <Button
                            text="×"
                            mode="bleed"
                            padding={2}
                            fontSize={1}
                            tone="critical"
                            title="Remove row"
                            disabled={readOnly || displayRows.length <= 1}
                            onClick={() => removeRow(rowIdx)}
                          />
                        </Flex>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Box>

          <Box>
            <Stack space={2}>
              <Text size={1} weight="medium">
                Table note / source (optional)
              </Text>
              <TextInput
                value={caption}
                readOnly={readOnly}
                placeholder="Optional short note or source shown under the table"
                onChange={(e) => updateStringField('caption', e.currentTarget.value)}
              />
            </Stack>
          </Box>
        </Stack>
      </Card>
    </Stack>
  )
}
