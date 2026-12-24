import { expect, it } from 'vitest'
import { toCsv } from './csv'
import { parseText } from './identifierParser'

const lines = (text: string) => toCsv(parseText(text, 2026)).split('\r\n')

it('writes a header and one row per entry', () => {
  const out = lines('L85110KA1981PLC013115\nAAA-7497')
  expect(out).toHaveLength(3)
  expect(out[1]).toContain('Listed,KA,Karnataka,,1981,PLC,Public Limited Company,013115,85110')
  expect(out[2]).toContain('AAA-7497,Valid,LLP,N/A')
})
it('quotes commas and quotation marks', () => {
  expect(lines('say "hi", there')[1]).toContain('"say ""hi"", there"')
})
it('neutralises spreadsheet formulas', () => {
  expect(lines('=1+1')[1]).toContain("'=1+1")
})
