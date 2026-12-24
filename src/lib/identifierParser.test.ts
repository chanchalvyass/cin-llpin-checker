import { describe, expect, it } from 'vitest'
import { parseIdentifier, parseText, type DecodedCompany } from './identifierParser'
import { COMPANY_TYPES, STATES } from './lookups'
import { NIC_DIVISIONS } from './nic'
import { SAMPLE_TEXT } from './sampleData'

const YEAR = 2026
const parse = (text: string) => parseIdentifier(text, YEAR)
const messages = (text: string) => parse(text).errors.map((e) => e.message)
const company = (text: string) => parse(text).decoded as DecodedCompany

describe('valid CINs', () => {
  it('decodes every field', () => {
    const r = parse('L85110KA1981PLC013115')
    expect(r.valid).toBe(true)
    expect(r.errors).toEqual([])
    expect(r.decoded).toEqual({
      kind: 'company',
      listing: 'Listed',
      stateCode: 'KA',
      state: 'Karnataka',
      roc: undefined,
      year: 1981,
      typeCode: 'PLC',
      type: 'Public Limited Company',
      registrationNumber: '013115',
      industry: {
        code: '85110', division: '85', label: 'Health and social work',
        edition: 'NIC-2004', editionUncertain: false,
      },
    })
  })

  // CINs seen on company-data sites, one per disputed or unusual code.
  it.each([
    ['U52399LH2022PTC011300', 'Ladakh'],
    ['U62091OD2023PTC044409', 'Odisha'],
    ['U22191TS2024PTC186518', 'Telangana'],
    ['U24110TG1981PTC003205', 'Telangana'],
    ['U68200UT2023PTC016068', 'Uttarakhand'],
    ['U65921UR1997PTC032731', 'Uttarakhand'],
    ['U22100CT2022PTC013943', 'Chhattisgarh'],
    ['U15490DN2022PTC005723', 'Dadra and Nagar Haveli'],
    ['U28112TZ2006PTC013294', 'Tamil Nadu'],
    ['U28900PN2022PTC211806', 'Maharashtra'],
    ['U79110DC2026PTC470766', 'Delhi'],
    ['U68200UW2026PTC251123', 'Uttar Pradesh'],
    ['U49224MR2026PTC473607', 'Maharashtra'],
    ['U62090ME2026PTC476179', 'Maharashtra'],
    ['U91110KL1950GAT000275', 'Kerala'],
    ['U99999MH1958ULL011199', 'Maharashtra'],
    ['U22130DL2007ULT170188', 'Delhi'],
    ['U27100GJ2005FLC045786', 'Gujarat'],
    ['U51909HR1901PLC008636', 'Haryana'],
  ])('accepts issued CIN %s', (cin, state) => {
    expect(messages(cin)).toEqual([])
    expect(company(cin).state).toBe(state)
  })

  it('accepts every listed state and type code', () => {
    for (const s of Object.keys(STATES)) expect(parse(`U72900${s}2016PTC281055`).valid, s).toBe(true)
    for (const t of Object.keys(COMPANY_TYPES)) expect(parse(`U72900MH2016${t}281055`).valid, t).toBe(true)
  })

  it('names the RoC when the code identifies one', () => {
    expect(company('U28900PN2022PTC211806').roc).toBe('RoC Pune')
    expect(company('U72900MH2016PTC281055').roc).toBeUndefined()
  })

  it('notes, but accepts, a listed private company', () => {
    const r = parse('L01631KA2010PTC096843')
    expect(r.valid).toBe(true)
    expect(r.notes).toHaveLength(1)
  })
})

describe('industry', () => {
  it('has the documented number of divisions in each edition', () => {
    expect(Object.keys(NIC_DIVISIONS['NIC-2004'])).toHaveLength(62)
    expect(Object.keys(NIC_DIVISIONS['NIC-2008'])).toHaveLength(88)
  })
  it('reads the same division differently by year', () => {
    expect(company('U72900MH2016PTC281055').industry.label).toBe('Computer and related activities')
    expect(company('U72100MH2024PTC281055').industry.label).toBe('Scientific research and development')
  })
  it('marks 2023 as uncertain', () => {
    expect(company('U62091OD2023PTC044409').industry.editionUncertain).toBe(true)
  })
  it('does not reject or label unknown and placeholder codes', () => {
    expect(company('U07414CT1986PTC003445').industry.label).toBeUndefined()
    expect(company('U99999MH1958ULL011199').industry.label).toBeUndefined()
  })
})

describe('invalid CINs', () => {
  it('reports a bad listing code', () => {
    expect(messages('X72900MH2016PTC281055')).toEqual([
      "Invalid listing code 'X' at position 1 (expected L or U)",
    ])
  })
  it('reports every error with the characters at fault', () => {
    const r = parse('X7290AZZ2099XYZ28105B')
    expect(r.errors.map((e) => e.span)).toEqual([[0, 1], [1, 6], [6, 8], [8, 12], [12, 15], [15, 21]])
    expect(r.decoded).toBeUndefined()
  })
  it('spots a letter O typed for zero', () => {
    expect(messages('U729O0KA2015PTC081234')[0]).toContain('letter O or I')
  })
  it.each([
    ['CG', 'CT'], ['UK', 'UT or UR'], ['LA', 'LH'], ['DH', 'DN'],
  ])('hints at the right code for %s', (code, hint) => {
    const [m] = messages(`U72900${code}2016PTC281055`)
    expect(m).toContain(`Unknown state code '${code}' at positions 7–8`)
    expect(m).toContain(hint)
  })
  it('checks the year against both limits', () => {
    expect(messages('U72900MH2099PTC281055')).toEqual(["Incorporation year '2099' is in the future"])
    expect(messages('U72900MH2027PTC281055')).toHaveLength(1)
    expect(messages('U72900MH2026PTC281055')).toEqual([])
    expect(messages('U72900MH1850PTC281055')).toEqual([])
    expect(messages('U72900MH1849PTC281055')).toEqual(["Incorporation year '1849' is before 1850"])
  })
  it('is not fooled by names inherited from Object', () => {
    expect(parse('U72900MH2016CONSTRUCTOR').valid).toBe(false)
  })
})

describe('CINs of the wrong length', () => {
  it('names the short field without false errors in the others', () => {
    expect(messages('U72900MH2016PTC28105')).toEqual([
      'Expected 21 characters, got 20',
      "Registration number should be 6 digits, got 5 ('28105')",
    ])
    expect(messages('U7290MH2016PTC281055')).toEqual([
      'Expected 21 characters, got 20',
      "Industry code should be 5 digits, got 4 ('7290')",
    ])
  })
  it('still reports wrong values in the other fields', () => {
    expect(messages('U72900ZZ2099PTC2810555')).toEqual([
      'Expected 21 characters, got 22',
      "Unknown state code 'ZZ' at positions 7–8",
      "Incorporation year '2099' is in the future",
      "Registration number should be 6 digits, got 7 ('2810555')",
    ])
  })
  it('handles a missing listing code', () => {
    expect(messages('72900MH2016PTC281055')[1]).toContain('Listing code is missing')
  })
  it('lists what a truncated CIN lacks', () => {
    expect(messages('U72900MH2016')).toContain('Missing from the end: company type, registration number')
  })
  it('says when the remaining fields cannot be read', () => {
    const r = parse('X72O00MH2016PTC28105')
    expect(r.errors).toHaveLength(2)
    expect(r.notes).toHaveLength(1)
  })
})

describe('LLPINs', () => {
  it.each(['AAA-7497', 'aaa7497', ' AAA - 7497 ', 'AAA–7497'])('accepts %s', (text) => {
    const r = parse(text)
    expect(r.valid).toBe(true)
    expect(r.value).toBe('AAA-7497')
    expect(r.decoded).toEqual({ kind: 'llp' })
  })
  it.each([
    ['AAB-12345', 'Should end with 4 digits, got 5'],
    ['AB-1234', 'Should start with 3 letters, got 2'],
    ['AAB-12O4', "The last 4 characters must be digits, got '12O4'"],
    ['A1B-1234', "The first 3 characters must be letters, got 'A1B'"],
    ['AA-B1234', 'The hyphen belongs after the third letter, as in AAB-1234'],
    ['AAB--1234', 'Expected one hyphen, got 2'],
  ])('rejects %s', (text, message) => {
    expect(parse(text).looksLike).toBe('llp')
    expect(messages(text)).toContain(message)
  })
})

describe('other text', () => {
  it.each([
    ['ABCDE1234F', 'PAN'], ['27ABCDE1234F1Z5', 'GSTIN'], ['01234567', 'DIN'], ['F01234', 'FCRN'],
  ])('recognises %s as %s', (text, name) => {
    expect(messages(text)[0]).toContain(name)
  })
  it.each(['hello', '???', '12345', 'Infosys Limited'])('explains %s', (text) => {
    expect(messages(text)[0]).toContain('Not recognisable')
  })
})

describe('parseText', () => {
  const values = (text: string) => parseText(text, YEAR).map((e) => e.value)

  it('returns nothing for blank input', () => {
    expect(parseText(' \n\t\t\n , \r\n', YEAR)).toEqual([])
  })
  it('keeps original line numbers across blank lines and any line ending', () => {
    expect(parseText('AAA-7497\r\n\r\nAAB-1234\rAAC-1234', YEAR).map((e) => e.line)).toEqual([1, 3, 4])
  })
  it('cleans spreadsheet noise', () => {
    expect(values('\t"u72900mh2016ptc281055",\t\n\uFEFFU72900 MH2016 PTC281055\nU72900-MH-2016-PTC-281055\u00a0;'))
      .toEqual(Array(3).fill('U72900MH2016PTC281055'))
  })
  it('picks the identifier out of a row with other cells', () => {
    expect(values('1\tInfosys Limited\tL85110KA1981PLC013115\tBengaluru')).toEqual(['L85110KA1981PLC013115'])
    expect(values('1. Infosys Limited L85110KA1981PLC013115')).toEqual(['L85110KA1981PLC013115'])
  })
  it('keeps a broken identifier from such a row', () => {
    expect(values('Acme Pvt Ltd\tU72900MH2016PTC28105')).toEqual(['U72900MH2016PTC28105'])
  })
  it('splits several identifiers on one line', () => {
    expect(values('AAA-7497, AAB-1234 U72900MH2016PTC281055')).toEqual([
      'AAA-7497', 'AAB-1234', 'U72900MH2016PTC281055',
    ])
  })
  it('flags duplicates by normalised value', () => {
    expect(parseText('AAA-7497\nAAB-1234\naaa7497\nAAA7497', YEAR).map((e) => e.duplicateOf))
      .toEqual([undefined, undefined, 1, 1])
  })
  it('sample data has valid, invalid and duplicate entries', () => {
    const s = parseText(SAMPLE_TEXT, YEAR)
    expect([s.length, s.filter((e) => e.valid).length, s.filter((e) => e.duplicateOf).length])
      .toEqual([18, 12, 1])
  })
  it('parses 10,000 lines in under a second', () => {
    const text = Array.from({ length: 10_000 }, (_, i) => `U72900MH2016PTC${String(i).padStart(6, '0')}`).join('\n')
    const start = performance.now()
    expect(parseText(text, YEAR)).toHaveLength(10_000)
    expect(performance.now() - start).toBeLessThan(1000)
  })
})
