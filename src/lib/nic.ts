/**
 * Industry division (first two digits) for the NIC code inside a CIN.
 *
 * The code's meaning depends on which edition of the National Industrial
 * Classification was in use: 72 is computing in NIC-2004 but scientific
 * research in NIC-2008. A CIN does not say which edition it used, so the
 * edition is inferred from the incorporation year and the label is indicative.
 */

export type NicEdition = 'NIC-2004' | 'NIC-2008'

export interface Industry {
  /** The 5-digit code from the CIN. */
  code: string
  division: string
  /** Undefined when the code is a placeholder or not in the edition used. */
  label?: string
  edition: NicEdition
  /** True for 2023, when CINs were issued under both editions. */
  editionUncertain: boolean
}

/** First year in which CINs carry NIC-2008 codes. */
const NIC_2008_FROM = 2023

/** Used on many older CINs to mean "not classified". */
const PLACEHOLDER = '99999'

const NIC_2004: Readonly<Record<string, string>> = {
  '01': 'Agriculture and hunting',
  '02': 'Forestry and logging',
  '05': 'Fishing and fish farming',
  '10': 'Coal, lignite and peat mining',
  '11': 'Crude petroleum and natural gas extraction',
  '12': 'Uranium and thorium mining',
  '13': 'Metal ore mining',
  '14': 'Other mining and quarrying',
  '15': 'Food products and beverages',
  '16': 'Tobacco products',
  '17': 'Textiles',
  '18': 'Wearing apparel',
  '19': 'Leather, luggage and footwear',
  '20': 'Wood and wood products',
  '21': 'Paper and paper products',
  '22': 'Publishing and printing',
  '23': 'Coke, refined petroleum and nuclear fuel',
  '24': 'Chemicals and chemical products',
  '25': 'Rubber and plastic products',
  '26': 'Non-metallic mineral products',
  '27': 'Basic metals',
  '28': 'Fabricated metal products',
  '29': 'Machinery and equipment',
  '30': 'Office and computing machinery',
  '31': 'Electrical machinery',
  '32': 'Radio, TV and communication equipment',
  '33': 'Medical, precision and optical instruments',
  '34': 'Motor vehicles and trailers',
  '35': 'Other transport equipment',
  '36': 'Furniture and other manufacturing',
  '37': 'Recycling',
  '40': 'Electricity, gas and steam supply',
  '41': 'Water collection and distribution',
  '45': 'Construction',
  '50': 'Motor vehicle sale and repair, fuel retail',
  '51': 'Wholesale trade',
  '52': 'Retail trade',
  '55': 'Hotels and restaurants',
  '60': 'Land transport and pipelines',
  '61': 'Water transport',
  '62': 'Air transport',
  '63': 'Transport support and travel agencies',
  '64': 'Post and telecommunications',
  '65': 'Financial intermediation',
  '66': 'Insurance and pension funding',
  '67': 'Activities auxiliary to finance',
  '70': 'Real estate',
  '71': 'Machinery and equipment rental',
  '72': 'Computer and related activities',
  '73': 'Research and development',
  '74': 'Other business activities',
  '75': 'Public administration and defence',
  '80': 'Education',
  '85': 'Health and social work',
  '90': 'Sewage, refuse disposal and sanitation',
  '91': 'Membership organisations',
  '92': 'Recreation, culture and sport',
  '93': 'Other service activities',
  '95': 'Households employing domestic staff',
  '96': 'Household goods production for own use',
  '97': 'Household services for own use',
  '99': 'Extraterritorial organisations',
}

const NIC_2008: Readonly<Record<string, string>> = {
  '01': 'Crop and animal production',
  '02': 'Forestry and logging',
  '03': 'Fishing and aquaculture',
  '05': 'Coal and lignite mining',
  '06': 'Crude petroleum and natural gas extraction',
  '07': 'Metal ore mining',
  '08': 'Other mining and quarrying',
  '09': 'Mining support services',
  '10': 'Food products',
  '11': 'Beverages',
  '12': 'Tobacco products',
  '13': 'Textiles',
  '14': 'Wearing apparel',
  '15': 'Leather and related products',
  '16': 'Wood and wood products',
  '17': 'Paper and paper products',
  '18': 'Printing and recorded media',
  '19': 'Coke and refined petroleum',
  '20': 'Chemicals and chemical products',
  '21': 'Pharmaceuticals',
  '22': 'Rubber and plastic products',
  '23': 'Non-metallic mineral products',
  '24': 'Basic metals',
  '25': 'Fabricated metal products',
  '26': 'Computer, electronic and optical products',
  '27': 'Electrical equipment',
  '28': 'Machinery and equipment',
  '29': 'Motor vehicles and trailers',
  '30': 'Other transport equipment',
  '31': 'Furniture',
  '32': 'Other manufacturing',
  '33': 'Machinery repair and installation',
  '35': 'Electricity, gas and steam supply',
  '36': 'Water collection and supply',
  '37': 'Sewerage',
  '38': 'Waste collection and recovery',
  '39': 'Remediation and waste management',
  '41': 'Building construction',
  '42': 'Civil engineering',
  '43': 'Specialised construction',
  '45': 'Motor vehicle trade and repair',
  '46': 'Wholesale trade',
  '47': 'Retail trade',
  '49': 'Land transport and pipelines',
  '50': 'Water transport',
  '51': 'Air transport',
  '52': 'Warehousing and transport support',
  '53': 'Postal and courier activities',
  '55': 'Accommodation',
  '56': 'Food and beverage services',
  '58': 'Publishing',
  '59': 'Film, video, TV and music production',
  '60': 'Broadcasting and programming',
  '61': 'Telecommunications',
  '62': 'Computer programming and consultancy',
  '63': 'Information services',
  '64': 'Financial services',
  '65': 'Insurance and pension funding',
  '66': 'Other financial activities',
  '68': 'Real estate',
  '69': 'Legal and accounting',
  '70': 'Head offices and management consultancy',
  '71': 'Architecture and engineering',
  '72': 'Scientific research and development',
  '73': 'Advertising and market research',
  '74': 'Other professional and technical activities',
  '75': 'Veterinary activities',
  '77': 'Rental and leasing',
  '78': 'Employment activities',
  '79': 'Travel agencies and tour operators',
  '80': 'Security and investigation',
  '81': 'Building services and landscaping',
  '82': 'Office administration and business support',
  '84': 'Public administration and defence',
  '85': 'Education',
  '86': 'Human health',
  '87': 'Residential care',
  '88': 'Social work without accommodation',
  '90': 'Creative arts and entertainment',
  '91': 'Libraries, museums and culture',
  '92': 'Gambling and betting',
  '93': 'Sports, amusement and recreation',
  '94': 'Membership organisations',
  '95': 'Computer and household goods repair',
  '96': 'Other personal services',
  '97': 'Households employing domestic staff',
  '98': 'Household production for own use',
  '99': 'Extraterritorial organisations',
}

export const NIC_DIVISIONS: Readonly<Record<NicEdition, Readonly<Record<string, string>>>> = {
  'NIC-2004': NIC_2004,
  'NIC-2008': NIC_2008,
}

export function describeIndustry(code: string, year: number): Industry {
  const edition: NicEdition = year >= NIC_2008_FROM ? 'NIC-2008' : 'NIC-2004'
  const division = code.slice(0, 2)
  return {
    code,
    division,
    label: code === PLACEHOLDER ? undefined : NIC_DIVISIONS[edition][division],
    edition,
    editionUncertain: year === NIC_2008_FROM,
  }
}
