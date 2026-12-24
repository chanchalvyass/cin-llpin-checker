# CIN and LLPIN checker

Paste a list of Indian company (CIN) and LLP (LLPIN) numbers. Each one is checked, decoded, and, if it is wrong, explained: which characters, and why. Everything runs in the browser; there is no backend and nothing is uploaded.

Built as a preselection assignment for FileSure.

## Run it

Needs Node.js 22.12 or later.

```sh
npm install
npm run dev      # local server
npm test         # unit tests
npm run build    # type-check and build to dist/
npm run preview  # serve the build
```

## Architecture

React, TypeScript, Vite and Tailwind CSS. All the rules live in `src/lib`, which has no UI imports.

| File | Purpose |
|---|---|
| `src/lib/identifierParser.ts` | Cleaning, detection, validation, decoding. Start here. |
| `src/lib/lookups.ts` | State/RoC and company type codes, plus hints for common wrong codes |
| `src/lib/nic.ts` | Industry divisions for NIC-2004 and NIC-2008 |
| `src/lib/csv.ts` | CSV export |
| `src/lib/*.test.ts` | Unit tests (Vitest) |
| `src/components/` | Input, summary filters, table (900px and wider), cards (narrower) |

`parseText(text)` returns one entry per identifier, with `errors`, `notes` and, when valid, `decoded`.

## CIN rules

21 characters:

| Position | Field | Rule |
|---|---|---|
| 1 | Listing | `L` listed, `U` unlisted |
| 2–6 | Industry | 5 digits. An unknown NIC division is not an error |
| 7–8 | State or RoC | Must be in the table |
| 9–12 | Year | 1850 to the current year |
| 13–15 | Company type | Must be in the table |
| 16–21 | Registration number | 6 digits |

MCA does not publish an official specification. The tables come from published lists, and disputed codes were checked against issued CINs on company-data sites. Choices worth knowing:

- **Ladakh is `LH`**, not `LA`.
- **Old and new codes both pass:** `OR`/`OD`, `TG`/`TS`, `UR`/`UT`.
- **RoC codes:** `PN` (Pune), `TZ` (Coimbatore), and the offices opened on 16 February 2026: `DC`, `UW`, `MR`, `ME`, `WR`. An issued CIN was found for each except `WR`, which rests on one published list.
- **`CG`, `UK`, `LA`, `DH`** are rejected with a hint at the right code.
- **`FLC`** is labelled as a public subsidiary of a foreign company. Many sites say "Financial Lease Company", so the app adds a note.
- **`L` with `PTC` or `OPC`** passes with a note, because such CINs exist.
- **Industry is indicative.** A CIN does not state its NIC edition. The app assumes NIC-2004 up to 2022 and NIC-2008 from 2023, and marks 2023 as uncertain because both were used. NIC-2008 divisions were checked against the MoSPI list. NIC-2004 divisions 01–60 were checked against a published list; 61–99 follow ISIC Rev 3.1, on which NIC-2004 is based, and were not checked line by line.

## LLPIN rules

Three letters, a hyphen, four digits: `AAB-1234`. The hyphen is optional on input and always shown. An LLPIN is a serial number, so it has no state, year or type to decode.

No published format was found for foreign LLP numbers (FLLPIN). An MCA list shows them in the same style as LLPINs, so the app cannot tell them apart.

## Edge cases

- Lowercase, inner spaces, quotes, trailing commas and tabs, non-breaking and zero-width characters, typographic dashes, any line ending
- Spreadsheet rows: the identifier is picked out of the other cells
- Several identifiers on one line
- Wrong length: letters and digits alternate in a CIN, so the parser finds which field is short or long instead of reporting every shifted field
- Letter `O` or `I` typed for `0` or `1`
- PAN, GSTIN, DIN and FCRN are named as such
- Duplicates are flagged with the first line number and can be hidden
- Long lists: 100 rows are added at a time; search, counts and export cover the whole list
- CSV cells that could run as spreadsheet formulas are neutralised

A valid result means the number is correctly formed. It does not confirm that the entity exists or is active.

## Deploy

`npm run build` produces a static `dist/` folder with relative paths.

- **Vercel or Netlify:** import the repository. Build command `npm run build`, output directory `dist`.
- **GitHub Pages:** in the repository, set Settings > Pages > Source to "GitHub Actions". `.github/workflows/deploy.yml` tests, builds and deploys on each push to `main`.

## Sources

- [FalconEbiz: CIN format and codes](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html) and [NIC codes in CINs](https://www.falconebiz.com/blogs/nic-code-in-cin-how-to-read-a-company-s-industry-code.html)
- [CS Pratik: state codes](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
- [Ofin Legal: CIN and LLPIN lookup](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/)
- [PIB: new RoCs from 16 February 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1)
- [MoSPI: NIC-2008](https://mospi.gov.in/sites/default/files/6ec_dirEst/ec6_NIC_2008_Code.pdf)
- [InstaFinancials: NIC-2004](https://process.instafinancials.com/insta-tools/NIC-CODE2004.html)
