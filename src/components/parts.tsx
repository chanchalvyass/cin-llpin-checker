import type { ReactNode } from 'react'
import type { DecodedCompany, Entry } from '../lib/identifierParser'

const TONES = {
  ok: 'bg-ok-soft text-ok',
  bad: 'bg-bad-soft text-bad',
  accent: 'bg-accent-soft text-accent',
  warn: 'bg-warn-soft text-warn',
  plain: 'bg-page text-muted',
}

export function Badge({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONES[tone]}`}>
      {children}
    </span>
  )
}

export function StatusBadge({ entry }: { entry: Entry }) {
  return entry.valid ? <Badge tone="ok">Valid</Badge> : <Badge tone="bad">Invalid</Badge>
}

export function ListingBadge({ listing }: { listing: DecodedCompany['listing'] }) {
  return <Badge tone={listing === 'Listed' ? 'accent' : 'plain'}>{listing}</Badge>
}

export function DuplicateBadge({ entry }: { entry: Entry }) {
  if (entry.duplicateOf === undefined) return null
  return <Badge tone="warn">Repeats line {entry.duplicateOf}</Badge>
}

/** The identifier, with the characters behind each error underlined in red. */
export function Identifier({ entry }: { entry: Entry }) {
  const spans = entry.errors
    .flatMap((e) => (e.span ? [e.span] : []))
    .sort((a, b) => a[0] - b[0])
  const pieces: ReactNode[] = []
  let position = 0
  for (const [start, end] of spans) {
    pieces.push(entry.value.slice(position, start))
    pieces.push(
      <mark
        key={start}
        className="bg-bad-soft text-bad underline decoration-2 underline-offset-4"
      >
        {entry.value.slice(start, end)}
      </mark>,
    )
    position = end
  }
  pieces.push(entry.value.slice(position))
  return <span className="code font-medium break-all">{pieces}</span>
}

export function ErrorList({ entry }: { entry: Entry }) {
  return (
    <ul className="space-y-1 text-sm text-bad">
      {entry.errors.map((e) => (
        <li key={e.message}>{e.message}</li>
      ))}
      {entry.notes.map((n) => (
        <li key={n} className="text-muted">
          {n}
        </li>
      ))}
    </ul>
  )
}

export function Notes({ entry }: { entry: Entry }) {
  if (entry.notes.length === 0) return null
  return <span className="mt-1 block text-xs text-warn">{entry.notes.join('. ')}</span>
}

/** A value with its code from the CIN and optional detail beneath. */
export function Coded({ label, code, detail }: { label: string; code: string; detail?: string }) {
  return (
    <>
      {label} <span className="code text-xs whitespace-nowrap text-muted">{code}</span>
      {detail && <span className="block text-xs text-muted">{detail}</span>}
    </>
  )
}

export function IndustryValue({ company }: { company: DecodedCompany }) {
  const { label, code, edition, editionUncertain } = company.industry
  return (
    <Coded
      label={label ?? 'Not classified'}
      code={code}
      detail={label && (editionUncertain ? `${edition}, or possibly NIC-2004` : edition)}
    />
  )
}
