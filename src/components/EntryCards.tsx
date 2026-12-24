import type { ReactNode } from 'react'
import type { Entry } from '../lib/identifierParser'
import { Coded, DuplicateBadge, ErrorList, Identifier, IndustryValue, ListingBadge, Notes, StatusBadge } from './parts'

export function EntryCards({ entries }: { entries: Entry[] }) {
  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <li key={entry.id} className="rounded-md border border-line bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge entry={entry} />
            {entry.decoded?.kind === 'company' && <ListingBadge listing={entry.decoded.listing} />}
            <DuplicateBadge entry={entry} />
            <span className="ml-auto text-xs text-muted tabular-nums">Line {entry.line}</span>
          </div>
          <p className="mt-2.5 text-base">
            <Identifier entry={entry} />
          </p>
          <div className="mt-3">
            <Details entry={entry} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function Details({ entry }: { entry: Entry }) {
  const d = entry.decoded
  if (!d) return <ErrorList entry={entry} />
  if (d.kind === 'llp') {
    return (
      <>
        <dl>
          <Row label="Entity">LLP</Row>
        </dl>
        <p className="mt-2 text-sm text-muted">
          An LLPIN does not include state, year or type. Listing does not apply.
        </p>
      </>
    )
  }
  return (
    <dl className="space-y-2">
      <Row label="Entity">Company</Row>
      <Row label="State / UT">
        <Coded label={d.state} code={d.stateCode} detail={d.roc} />
      </Row>
      <Row label="Year">{d.year}</Row>
      <Row label="Type">
        <Coded label={d.type} code={d.typeCode} />
        <Notes entry={entry} />
      </Row>
      <Row label="Industry">
        <IndustryValue company={d} />
      </Row>
    </dl>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-2 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
