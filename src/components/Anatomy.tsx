const PARTS = [
  ['L', 'Listed'],
  ['85110', 'Industry'],
  ['KA', 'Karnataka'],
  ['1981', 'Year'],
  ['PLC', 'Public limited'],
  ['013115', 'Registration no.'],
] as const

/** Empty state: shows what a result contains by taking one CIN apart. */
export function Anatomy() {
  return (
    <section
      aria-label="How to read a CIN"
      className="rounded-md border border-line bg-white px-5 py-6 sm:px-8 sm:py-8 xl:mt-10"
    >
      <h2 className="text-base font-semibold">What a CIN tells you</h2>
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:flex sm:flex-wrap sm:gap-x-6">
        {PARTS.map(([code, meaning]) => (
          <div key={code} className="flex flex-col">
            <dt className="code border-b-2 border-accent pb-1.5 text-xl font-medium sm:text-2xl">{code}</dt>
            <dd className="mt-1.5 text-sm text-muted">{meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 max-w-prose text-sm leading-6 text-muted">
        An LLPIN, such as <span className="code text-ink">AAB-1234</span>, is a serial number. It shows that
        the entity is an LLP, but not its state or year.
      </p>
    </section>
  )
}
