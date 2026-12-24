import { useMemo } from 'react'
import type { Entry } from '../lib/identifierParser'

export type FilterKey = 'all' | 'valid' | 'invalid' | 'companies' | 'llps'

/** Companies and LLPs count valid entries only, so the two add up to Valid. */
export const FILTERS: Record<FilterKey, { label: string; test: (e: Entry) => boolean }> = {
  all: { label: 'All', test: () => true },
  valid: { label: 'Valid', test: (e) => e.valid },
  invalid: { label: 'Invalid', test: (e) => !e.valid },
  companies: { label: 'Companies', test: (e) => e.decoded?.kind === 'company' },
  llps: { label: 'LLPs', test: (e) => e.decoded?.kind === 'llp' },
}

const KEYS = Object.keys(FILTERS) as FilterKey[]
const NUMBER_COLOR: Partial<Record<FilterKey, string>> = { valid: 'text-ok', invalid: 'text-bad' }

interface Props {
  entries: Entry[]
  active: FilterKey
  onSelect: (key: FilterKey) => void
}

/** The summary counts double as the filters. */
export function SummaryFilters({ entries, active, onSelect }: Props) {
  const counts = useMemo(
    () => Object.fromEntries(KEYS.map((k) => [k, entries.filter(FILTERS[k].test).length])),
    [entries],
  )
  return (
    <div role="group" aria-label="Filter results" className="grid grid-cols-6 gap-2 sm:grid-cols-5">
      {KEYS.map((key, i) => (
        <button
          key={key}
          type="button"
          aria-pressed={active === key}
          onClick={() => onSelect(key)}
          className={`rounded-md border px-3 py-2 text-left sm:col-span-1 sm:px-4 sm:py-3 ${i < 3 ? 'col-span-2' : 'col-span-3'} ${
            active === key ? 'border-accent bg-accent-soft' : 'border-line bg-white hover:border-field'
          }`}
        >
          <span className="block text-sm text-muted">{FILTERS[key].label}</span>
          <span className={`block text-xl font-semibold tabular-nums sm:text-2xl ${NUMBER_COLOR[key] ?? ''}`}>
            {counts[key].toLocaleString('en-IN')}
          </span>
        </button>
      ))}
    </div>
  )
}
