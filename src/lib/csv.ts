import type { Entry } from './identifierParser'

const HEADER = [
  'Line', 'Identifier', 'Status', 'Entity', 'Listing', 'State code', 'State', 'RoC',
  'Year', 'Type code', 'Company type', 'Registration number', 'NIC code',
  'Industry (indicative)', 'NIC edition (assumed)', 'Errors', 'Notes',
  'Duplicate of line', 'Pasted text',
]

/**
 * Quotes a cell for CSV. Cells starting with = + - @ would run as formulas in
 * Excel, and the text came from an unknown source, so they get a leading '.
 */
function cell(value: string | number | undefined): string {
  let text = value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function toCsv(entries: readonly Entry[]): string {
  const rows = entries.map((e) => {
    const c = e.decoded?.kind === 'company' ? e.decoded : undefined
    const entity = c ? 'Company' : e.decoded ? 'LLP' : ''
    return [
      e.line, e.value, e.valid ? 'Valid' : 'Invalid', entity,
      c ? c.listing : e.decoded ? 'N/A' : '',
      c?.stateCode, c?.state, c?.roc, c?.year, c?.typeCode, c?.type, c?.registrationNumber,
      c?.industry.code, c?.industry.label, c?.industry.label ? c.industry.edition : '',
      e.errors.map((i) => i.message).join('; '), e.notes.join('; '),
      e.duplicateOf, e.raw.trim(),
    ]
  })
  return [HEADER, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')
}
