import { useEffect, useState } from 'react'
import { toCsv } from '../lib/csv'
import type { Entry } from '../lib/identifierParser'

/** Exports exactly what the current filter and search show, not only the rows on screen. */
export function ExportButtons({ entries }: { entries: Entry[] }) {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(null), 2500)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(toCsv(entries))
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }

  function download() {
    // The byte order mark makes Excel read the file as UTF-8.
    const url = URL.createObjectURL(new Blob(['\uFEFF' + toCsv(entries)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'cin-llpin-results.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const none = entries.length === 0
  return (
    <>
      <button type="button" className="btn min-w-28" disabled={none} onClick={copy}>
        <span aria-live="polite">
          {copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Copy blocked' : 'Copy as CSV'}
        </span>
      </button>
      <button
        type="button"
        className="btn border-accent bg-accent text-white hover:border-accent hover:bg-accent/90"
        disabled={none}
        onClick={download}
      >
        Download CSV
      </button>
    </>
  )
}
