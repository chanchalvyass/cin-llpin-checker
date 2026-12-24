import { useRef } from 'react'

interface Props {
  text: string
  onChange: (text: string) => void
  onSample: () => void
  /** Shorter input below the side-by-side layout, so results are in view. */
  compact: boolean
}

export function InputPanel({ text, onChange, onSample, compact }: Props) {
  const input = useRef<HTMLTextAreaElement>(null)

  return (
    <section aria-label="Input" className="xl:sticky xl:top-6">
      <div className="flex min-h-10 items-center justify-between">
        <label htmlFor="identifiers" className="text-sm font-medium">
          CINs and LLPINs, one per line
        </label>
        {text !== '' && (
          <button
            type="button"
            className="-mr-2 min-h-10 rounded-md px-2 text-sm font-medium text-accent hover:underline"
            onClick={() => {
              onChange('')
              input.current?.focus()
            }}
          >
            Clear
          </button>
        )}
      </div>
      <textarea
        id="identifiers"
        ref={input}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder={'L85110KA1981PLC013115\nU72900MH2016PTC281055\nAAB-1234'}
        spellCheck={false}
        autoCapitalize="characters"
        autoCorrect="off"
        autoComplete="off"
        wrap="off"
        className={`code block w-full resize-y rounded-md border border-field bg-white p-3 text-base leading-7 placeholder:text-muted/70 xl:h-[min(60vh,560px)] ${compact ? 'h-40' : 'h-56'}`}
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* Only offered when empty, so it can never replace someone's list. */}
        {text === '' && (
          <button type="button" className="btn" onClick={onSample}>
            Try sample data
          </button>
        )}
        <p className="text-xs text-muted">Checked in your browser. Nothing is uploaded.</p>
      </div>
    </section>
  )
}
