import { useMemo, useState } from 'react'
import type { Entry } from '../lib/identifierParser'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { EntryCards } from './EntryCards'
import { EntryTable } from './EntryTable'
import { ExportButtons } from './ExportButtons'
import { FILTERS, SummaryFilters, type FilterKey } from './SummaryFilters'

/** Rows added at a time. Keeps the page light however long the list is. */
const PAGE_SIZE = 100

function searchText(e: Entry): string {
  const c = e.decoded?.kind === 'company' ? e.decoded : undefined
  const fields = c
    ? ['company', c.listing, c.stateCode, c.state, c.roc, c.year, c.typeCode, c.type, c.industry.label]
    : [e.decoded ? 'llp limited liability partnership' : '']
  return [e.value, e.raw, ...fields, ...e.errors.map((i) => i.message)].join(' ').toLowerCase()
}

export function Results({ entries }: { entries: Entry[] }) {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [query, setQuery] = useState('')
  const [hideDuplicates, setHideDuplicates] = useState(false)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const wide = useMediaQuery('(min-width: 900px)')

  const duplicates = useMemo(() => entries.filter((e) => e.duplicateOf !== undefined).length, [entries])
  const base = useMemo(
    () => (hideDuplicates ? entries.filter((e) => e.duplicateOf === undefined) : entries),
    [entries, hideDuplicates],
  )
  const index = useMemo(() => new Map(base.map((e) => [e.id, searchText(e)])), [base])
  const visible = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return base.filter(
      (e) => FILTERS[filter].test(e) && words.every((w) => index.get(e.id)!.includes(w)),
    )
  }, [base, filter, query, index])

  const shown = visible.slice(0, limit)
  const remaining = visible.length - shown.length

  return (
    <section aria-label="Results" className="min-w-0">
      <SummaryFilters
        entries={base}
        active={filter}
        onSelect={(key) => {
          setFilter(key)
          setLimit(PAGE_SIZE)
        }}
      />

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <input
          type="search"
          aria-label="Search results"
          placeholder="Search number, state, type or error"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setLimit(PAGE_SIZE)
          }}
          className="min-h-10 w-full rounded-md border border-field bg-white px-3 text-base placeholder:text-muted sm:w-80 sm:text-sm"
        />
        {duplicates > 0 && (
          <label className="flex min-h-10 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={hideDuplicates}
              onChange={(e) => setHideDuplicates(e.target.checked)}
              className="size-4 accent-accent"
            />
            Hide {duplicates.toLocaleString('en-IN')} {duplicates === 1 ? 'duplicate' : 'duplicates'}
          </label>
        )}
        <div className="flex gap-2 sm:ml-auto">
          <ExportButtons entries={visible} />
        </div>
      </div>

      <p role="status" className="sr-only">
        {visible.length} of {base.length} entries match
      </p>

      <div className="mt-4">
        {visible.length === 0 ? (
          <div className="rounded-md border border-line bg-white px-5 py-10 text-center text-sm">
            <p>No entries match this filter and search.</p>
            <button
              type="button"
              className="btn mt-4"
              onClick={() => {
                setFilter('all')
                setQuery('')
              }}
            >
              Show all entries
            </button>
          </div>
        ) : wide ? (
          <EntryTable entries={shown} />
        ) : (
          <EntryCards entries={shown} />
        )}
      </div>

      {remaining > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button type="button" className="btn" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, remaining)} more
          </button>
          <p className="text-sm text-muted tabular-nums">
            Showing {shown.length.toLocaleString('en-IN')} of {visible.length.toLocaleString('en-IN')}
          </p>
        </div>
      )}

      <p className="mt-6 max-w-prose text-xs leading-5 text-muted">
        Valid means the number is correctly formed. It does not confirm that the entity exists or is
        active, so check the MCA record for that. Industry is indicative: it comes from the code given
        when the CIN was issued, and companies often change business.
      </p>
    </section>
  )
}
