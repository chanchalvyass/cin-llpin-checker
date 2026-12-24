import { useDeferredValue, useMemo, useState } from 'react'
import { Anatomy } from './components/Anatomy'
import { InputPanel } from './components/InputPanel'
import { Results } from './components/Results'
import { parseText } from './lib/identifierParser'
import { SAMPLE_TEXT } from './lib/sampleData'

export function App() {
  const [text, setText] = useState('')
  // Typing stays responsive on long lists: results catch up at lower priority.
  const deferredText = useDeferredValue(text)
  const entries = useMemo(() => parseText(deferredText), [deferredText])
  const hasEntries = entries.length > 0

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">CIN and LLPIN checker</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted sm:text-base">
          Paste your list to check each number and see what it says about the company or LLP.
        </p>
      </header>

      <main className="mt-5 grid gap-6 sm:mt-6 xl:grid-cols-[320px_minmax(0,1fr)] xl:items-start">
        <InputPanel
          text={text}
          onChange={setText}
          onSample={() => setText(SAMPLE_TEXT)}
          compact={hasEntries}
        />
        {hasEntries ? <Results entries={entries} /> : <Anatomy />}
      </main>
    </div>
  )
}
