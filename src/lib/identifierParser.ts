/**
 * CIN and LLPIN parsing. Pure TypeScript with no UI dependencies.
 *
 *   text -> parseText()  -> splits into lines, pulls identifiers out of noise,
 *                           flags duplicates
 *        -> parseIdentifier() -> decides CIN / LLPIN / neither
 *        -> validateCin() or validateLlpin() -> collects every error
 *
 * CIN layout (21 characters):
 *
 *   L   85110   KA   1981   PLC   013115
 *   1    2-6    7-8  9-12  13-15   16-21
 */
import { COMPANY_TYPES, COMPANY_TYPE_HINTS, STATES, STATE_HINTS } from './lookups'
import { describeIndustry, type Industry } from './nic'

export const CIN_LENGTH = 21
/** India's first companies statute, so nothing can have registered earlier. */
export const EARLIEST_YEAR = 1850

export interface Issue {
  message: string
  /** Characters at fault in `value`, as [start, end). Lets the UI mark them. */
  span?: [number, number]
}

export interface DecodedCompany {
  kind: 'company'
  listing: 'Listed' | 'Unlisted'
  stateCode: string
  state: string
  roc?: string
  year: number
  typeCode: string
  type: string
  registrationNumber: string
  industry: Industry
}

/** An LLPIN is a serial number: it carries no state, year or type. */
export interface DecodedLlp {
  kind: 'llp'
}

export interface ParseResult {
  /** Cleaned identifier: uppercase, no stray spaces, LLPIN hyphen restored. */
  value: string
  /** What the text appears to be, even when it is invalid. */
  looksLike: 'company' | 'llp' | 'unknown'
  valid: boolean
  errors: Issue[]
  /** Things worth knowing that do not make the identifier invalid. */
  notes: string[]
  /** Present only when valid. */
  decoded?: DecodedCompany | DecodedLlp
}

export interface Entry extends ParseResult {
  id: number
  /** 1-based line number in the pasted text. */
  line: number
  /** The line exactly as pasted. */
  raw: string
  /** Line number of the first occurrence, when this is a repeat. */
  duplicateOf?: number
}

// ---------------------------------------------------------------------------
// CIN
// ---------------------------------------------------------------------------

type FieldKey = 'listing' | 'industry' | 'state' | 'year' | 'type' | 'registration'

interface Field {
  key: FieldKey
  label: string
  start: number
  length: number
  digits: boolean
}

const FIELDS: readonly Field[] = [
  { key: 'listing', label: 'Listing code', start: 0, length: 1, digits: false },
  { key: 'industry', label: 'Industry code', start: 1, length: 5, digits: true },
  { key: 'state', label: 'State code', start: 6, length: 2, digits: false },
  { key: 'year', label: 'Incorporation year', start: 8, length: 4, digits: true },
  { key: 'type', label: 'Company type', start: 12, length: 3, digits: false },
  { key: 'registration', label: 'Registration number', start: 15, length: 6, digits: true },
]

/** "position 1" or "positions 7–8", counted from 1 as a person would. */
function at(field: Field): string {
  return field.length === 1
    ? `position ${field.start + 1}`
    : `positions ${field.start + 1}–${field.start + field.length}`
}

/** Validates one field that has the right length. Returns null when it is fine. */
function checkField(field: Field, text: string, currentYear: number): string | null {
  if (field.digits && !/^\d+$/.test(text)) {
    const swap = /^[\dOI]+$/.test(text) ? '. Check for a letter O or I typed in place of 0 or 1' : ''
    return `${field.label} must be ${field.length} digits, got '${text}' at ${at(field)}${swap}`
  }
  switch (field.key) {
    case 'listing':
      return text === 'L' || text === 'U'
        ? null
        : `Invalid listing code '${text}' at position 1 (expected L or U)`
    case 'state': {
      if (Object.hasOwn(STATES, text)) return null
      const hint = Object.hasOwn(STATE_HINTS, text) ? `. ${STATE_HINTS[text]}` : ''
      return `Unknown state code '${text}' at ${at(field)}${hint}`
    }
    case 'year': {
      const year = Number(text)
      if (year > currentYear) return `Incorporation year '${text}' is in the future`
      if (year < EARLIEST_YEAR) return `Incorporation year '${text}' is before ${EARLIEST_YEAR}`
      return null
    }
    case 'type': {
      if (Object.hasOwn(COMPANY_TYPES, text)) return null
      const hint = Object.hasOwn(COMPANY_TYPE_HINTS, text) ? `: ${COMPANY_TYPE_HINTS[text]}` : ''
      return `Unknown company type '${text}' at ${at(field)}${hint}`
    }
    default:
      return null
  }
}

/**
 * Validates a CIN of the wrong length.
 *
 * Fixed positions are useless here: one missing character shifts everything
 * after it and would produce a string of false errors. But a CIN alternates
 * letters and digits (1 letter, 5 digits, 2 letters, ...), so splitting it into
 * runs still lines up with the fields and shows which one is short or long.
 */
function checkWrongLength(value: string, currentYear: number): { errors: Issue[]; notes: string[] } {
  const errors: Issue[] = [{ message: `Expected ${CIN_LENGTH} characters, got ${value.length}` }]
  const notes: string[] = []

  const runs: string[] = /^[A-Z0-9]+$/.test(value) ? (value.match(/[A-Z]+|\d+/g) ?? []) : []
  if (/^\d/.test(value)) runs.unshift('') // listing code left out

  if (runs.length === 0 || runs.length > FIELDS.length) {
    const first = checkField(FIELDS[0], value.charAt(0), currentYear)
    if (first) errors.push({ message: first, span: [0, 1] })
    notes.push('The other fields cannot be read reliably until the length is right')
    return { errors, notes }
  }

  let offset = 0
  runs.forEach((run, i) => {
    const field = FIELDS[i]
    const span: [number, number] = [offset, offset + run.length]
    offset += run.length
    if (run === '') {
      errors.push({ message: 'Listing code is missing from the start (expected L or U)' })
    } else if (run.length !== field.length) {
      const unit = field.digits ? 'digit' : 'letter'
      errors.push({
        message: `${field.label} should be ${field.length} ${unit}${field.length > 1 ? 's' : ''}, got ${run.length} ('${run}')`,
        span,
      })
    } else {
      const message = checkField(field, run, currentYear)
      if (message) errors.push({ message, span })
    }
  })

  const missing = FIELDS.slice(runs.length).map((f) => f.label.toLowerCase())
  if (missing.length > 0) errors.push({ message: `Missing from the end: ${missing.join(', ')}` })
  return { errors, notes }
}

export function validateCin(value: string, currentYear: number): ParseResult {
  const base = { value, looksLike: 'company' as const }

  if (value.length !== CIN_LENGTH) {
    return { ...base, valid: false, ...checkWrongLength(value, currentYear) }
  }

  const errors: Issue[] = []
  const part = {} as Record<FieldKey, string>
  for (const field of FIELDS) {
    const end = field.start + field.length
    const text = value.slice(field.start, end)
    part[field.key] = text
    const message = checkField(field, text, currentYear)
    if (message) errors.push({ message, span: [field.start, end] })
  }
  if (errors.length > 0) return { ...base, valid: false, errors, notes: [] }

  const state = STATES[part.state]
  const year = Number(part.year)
  const notes: string[] = []
  if (part.listing === 'L' && (part.type === 'PTC' || part.type === 'OPC')) {
    notes.push(`Marked as listed but typed ${part.type}. Unusual, so check it against MCA records`)
  }
  if (part.type === 'FLC') {
    notes.push('Some published lists describe FLC as Financial Lease Company')
  }

  return {
    ...base,
    valid: true,
    errors,
    notes,
    decoded: {
      kind: 'company',
      listing: part.listing === 'L' ? 'Listed' : 'Unlisted',
      stateCode: part.state,
      state: state.name,
      roc: state.roc,
      year,
      typeCode: part.type,
      type: COMPANY_TYPES[part.type],
      registrationNumber: part.registration,
      industry: describeIndustry(part.industry, year),
    },
  }
}

// ---------------------------------------------------------------------------
// LLPIN
// ---------------------------------------------------------------------------

/** Three letters and four digits. The hyphen is optional on input. */
export function validateLlpin(value: string): ParseResult {
  const base = { looksLike: 'llp' as const, notes: [] }
  const body = value.replaceAll('-', '')
  const hyphens = value.length - body.length

  if (/^[A-Z]{3}\d{4}$/.test(body) && (hyphens === 0 || (hyphens === 1 && value[3] === '-'))) {
    return {
      ...base,
      value: `${body.slice(0, 3)}-${body.slice(3)}`,
      valid: true,
      errors: [],
      decoded: { kind: 'llp' },
    }
  }

  const errors: Issue[] = []
  if (hyphens > 1) {
    errors.push({ message: `Expected one hyphen, got ${hyphens}` })
  } else if (hyphens === 1 && value[3] !== '-') {
    const i = value.indexOf('-')
    errors.push({ message: 'The hyphen belongs after the third letter, as in AAB-1234', span: [i, i + 1] })
  }

  if (body.length !== 7) {
    errors.push({ message: `Expected 7 characters (3 letters and 4 digits), got ${body.length}` })
    const runs = /^([A-Z]*)(\d*)$/.exec(body)
    if (runs && runs[1].length !== 3) {
      errors.push({ message: `Should start with 3 letters, got ${runs[1].length}` })
    }
    if (runs && runs[2].length !== 4) {
      errors.push({ message: `Should end with 4 digits, got ${runs[2].length}` })
    }
  } else {
    // Spans are only meaningful when the hyphen is absent or in its place.
    const aligned = hyphens === 0 || (hyphens === 1 && value[3] === '-')
    const letters = body.slice(0, 3)
    const digits = body.slice(3)
    if (!/^[A-Z]{3}$/.test(letters)) {
      errors.push({
        message: `The first 3 characters must be letters, got '${letters}'`,
        span: aligned ? [0, 3] : undefined,
      })
    }
    if (!/^\d{4}$/.test(digits)) {
      errors.push({
        message: `The last 4 characters must be digits, got '${digits}'`,
        span: aligned ? [value.length - 4, value.length] : undefined,
      })
    }
  }
  return { ...base, value, valid: false, errors }
}

// ---------------------------------------------------------------------------
// Choosing between the two
// ---------------------------------------------------------------------------

/** Other Indian identifiers that end up in the wrong column. */
const OTHER_IDENTIFIERS: readonly [RegExp, string][] = [
  [/^[A-Z]{5}\d{4}[A-Z]$/, 'a PAN'],
  [/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]{3}$/, 'a GSTIN'],
  [/^\d{8}$/, 'a DIN (director number)'],
  [/^F\d{5}$/, 'a foreign company number (FCRN)'],
]

function looksLike(value: string): ParseResult['looksLike'] {
  const body = value.replaceAll('-', '')
  if (!/\d/.test(body)) return body.length === CIN_LENGTH ? 'company' : 'unknown'
  if (/^[LU]\d/.test(value)) return 'company'
  if (/^[A-Z]/.test(value)) {
    if (value.includes('-') && body.length <= 10) return 'llp'
    if (body.length === 7 || /^[A-Z]{2,4}\d{2,6}$/.test(body)) return 'llp'
  }
  return body.length >= 15 ? 'company' : 'unknown'
}

const CIN_SHAPE = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/

/** Uppercases and removes whitespace, invisible characters and wrapping punctuation. */
function clean(text: string): string {
  return text
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-') // typographic dashes
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/^["'`,;|.()[\]]+|["'`,;|.()[\]]+$/g, '')
}

/** Validates a single identifier. */
export function parseIdentifier(
  text: string,
  currentYear: number = new Date().getFullYear(),
): ParseResult {
  let value = clean(text)

  const other = OTHER_IDENTIFIERS.find(([pattern]) => pattern.test(value))
  if (other) {
    return {
      value,
      looksLike: 'unknown',
      valid: false,
      errors: [{ message: `This looks like ${other[1]}, not a CIN or LLPIN` }],
      notes: [],
    }
  }

  // Some documents print a CIN with hyphens between its parts.
  const unhyphenated = value.replaceAll('-', '')
  if (CIN_SHAPE.test(unhyphenated)) value = unhyphenated

  switch (looksLike(value)) {
    case 'company':
      return validateCin(value, currentYear)
    case 'llp':
      return validateLlpin(value)
    default:
      return {
        value: value || text.trim(),
        looksLike: 'unknown',
        valid: false,
        errors: [
          {
            message:
              'Not recognisable as a CIN (21 characters, like L85110KA1981PLC013115) or an LLPIN (like AAB-1234)',
          },
        ],
        notes: [],
      }
  }
}

// ---------------------------------------------------------------------------
// Whole paste
// ---------------------------------------------------------------------------

/** Close enough to an identifier to be worth validating on its own. */
function isPlausible(cell: string): boolean {
  const value = clean(cell)
  if (/^[A-Z]{2,4}-?\d{3,5}$/.test(value)) return true
  return (
    /^[A-Z0-9-]{17,25}$/.test(value) && /[A-Z]/.test(value) && (value.match(/\d/g) ?? []).length >= 8
  )
}

/**
 * Finds the identifiers in one line. A row copied from a spreadsheet can carry
 * other cells (company name, city), so those are dropped when an identifier is
 * found. If nothing stands out, the whole line is returned and gets reported.
 */
function extractCandidates(line: string): string[] {
  const found: string[] = []
  for (const cell of line.split(/[\t,;|]/)) {
    // Exact matches surrounded by other words: "1. Infosys L85110KA1981PLC013115"
    const exact = cell
      .split(/\s+/)
      .filter((word) => CIN_SHAPE.test(clean(word)) || /^[A-Z]{3}-\d{4}$/.test(clean(word)))
    if (exact.length > 0) found.push(...exact)
    else if (isPlausible(cell)) found.push(cell)
  }
  return found.length > 0 ? found : [line]
}

/** Parses pasted text: one entry per identifier, blank lines ignored. */
export function parseText(
  text: string,
  currentYear: number = new Date().getFullYear(),
): Entry[] {
  const entries: Entry[] = []
  const firstSeen = new Map<string, number>()

  text.split(/\r\n|\r|\n/).forEach((raw, index) => {
    // Skips blank lines and rows holding only separators, such as empty Excel rows.
    if (clean(raw) === '') return
    const line = index + 1
    for (const candidate of extractCandidates(raw)) {
      const result = parseIdentifier(candidate, currentYear)
      const duplicateOf = firstSeen.get(result.value)
      if (duplicateOf === undefined) firstSeen.set(result.value, line)
      entries.push({ ...result, id: entries.length, line, raw, duplicateOf })
    }
  })
  return entries
}
