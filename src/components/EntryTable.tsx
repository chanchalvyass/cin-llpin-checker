import type { Entry } from '../lib/identifierParser'
import { Coded, DuplicateBadge, ErrorList, Identifier, IndustryValue, ListingBadge, Notes, StatusBadge } from './parts'

const COLUMNS = ['Line', 'Number', 'Status', 'Entity', 'State / UT', 'Year', 'Company type', 'Industry (indicative)']

export function EntryTable({ entries }: { entries: Entry[] }) {
  return (
    <div className="rounded-md border border-line bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Decoded CINs and LLPINs</caption>
        <thead>
          <tr className="text-xs text-muted">
            {COLUMNS.map((c) => (
              <th key={c} scope="col" className="px-3 py-3 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="border-t border-line align-top *:px-3 *:py-3">
              <td className="text-muted tabular-nums">{entry.line}</td>
              <th scope="row" className="min-w-52 font-normal">
                <Identifier entry={entry} />
                <span className="mt-1 block empty:hidden">
                  <DuplicateBadge entry={entry} />
                </span>
              </th>
              <td>
                <StatusBadge entry={entry} />
              </td>
              <DetailCells entry={entry} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DetailCells({ entry }: { entry: Entry }) {
  const d = entry.decoded
  if (!d) {
    return (
      <td colSpan={5}>
        <ErrorList entry={entry} />
      </td>
    )
  }
  if (d.kind === 'llp') {
    return (
      <>
        <td>LLP</td>
        <td colSpan={4} className="text-muted">
          An LLPIN does not include state, year or type. Listing does not apply.
        </td>
      </>
    )
  }
  return (
    <>
      <td>
        Company
        <span className="mt-1 block">
          <ListingBadge listing={d.listing} />
        </span>
      </td>
      <td>
        <Coded label={d.state} code={d.stateCode} detail={d.roc} />
      </td>
      <td className="tabular-nums">{d.year}</td>
      <td>
        <Coded label={d.type} code={d.typeCode} />
        <Notes entry={entry} />
      </td>
      <td>
        <IndustryValue company={d} />
      </td>
    </>
  )
}
