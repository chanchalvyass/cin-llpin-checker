/**
 * Lookup tables for the coded parts of a CIN.
 *
 * MCA does not publish an official specification, so these come from published
 * lists cross-checked against CINs that have actually been issued.
 * See README.md for sources and for the codes where sources disagree.
 */

export interface StateInfo {
  /** Full name of the state or union territory. */
  name: string
  /** Set when the code identifies one particular RoC within the state. */
  roc?: string
}

/** Positions 7-8: state, union territory or RoC code. */
export const STATES: Readonly<Record<string, StateInfo>> = {
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CH: { name: 'Chandigarh' },
  CT: { name: 'Chhattisgarh' },
  DD: { name: 'Daman and Diu' },
  DL: { name: 'Delhi' },
  DN: { name: 'Dadra and Nagar Haveli' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HP: { name: 'Himachal Pradesh' },
  HR: { name: 'Haryana' },
  JH: { name: 'Jharkhand' },
  JK: { name: 'Jammu and Kashmir' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LD: { name: 'Lakshadweep' },
  LH: { name: 'Ladakh' }, // MCA uses LH, not the ISO/vehicle code LA
  MH: { name: 'Maharashtra' },
  ML: { name: 'Meghalaya' },
  MN: { name: 'Manipur' },
  MP: { name: 'Madhya Pradesh' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  PB: { name: 'Punjab' },
  PY: { name: 'Puducherry' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TN: { name: 'Tamil Nadu' },
  TR: { name: 'Tripura' },
  UP: { name: 'Uttar Pradesh' },
  WB: { name: 'West Bengal' },

  // States with an older and a newer code. Both are in circulation.
  OR: { name: 'Odisha' },
  OD: { name: 'Odisha' },
  TG: { name: 'Telangana' },
  TS: { name: 'Telangana' },
  UR: { name: 'Uttarakhand' },
  UT: { name: 'Uttarakhand' },

  // Codes for a second RoC within a state.
  PN: { name: 'Maharashtra', roc: 'RoC Pune' },
  TZ: { name: 'Tamil Nadu', roc: 'RoC Coimbatore' },

  // RoCs that opened on 16 February 2026.
  DC: { name: 'Delhi', roc: 'RoC Delhi-II' },
  UW: { name: 'Uttar Pradesh', roc: 'RoC Uttar Pradesh-II, Noida' },
  MR: { name: 'Maharashtra', roc: 'RoC Mumbai-II, Navi Mumbai' },
  ME: { name: 'Maharashtra', roc: 'RoC Nagpur' },
  WR: { name: 'West Bengal', roc: 'RoC Kolkata-II' },
}

/** Codes people reasonably expect to work, but which CINs do not use. */
export const STATE_HINTS: Readonly<Record<string, string>> = {
  CG: 'Chhattisgarh is CT in a CIN',
  UK: 'Uttarakhand is UT or UR in a CIN',
  LA: 'Ladakh is LH in a CIN',
  DH: 'Dadra and Nagar Haveli is DN and Daman and Diu is DD in a CIN',
}

/** Positions 13-15: company type. */
export const COMPANY_TYPES: Readonly<Record<string, string>> = {
  PLC: 'Public Limited Company',
  PTC: 'Private Limited Company',
  OPC: 'One Person Company',
  GOI: 'Central Government Company',
  SGC: 'State Government Company',
  NPL: 'Not-for-profit Company (Section 8)',
  FLC: 'Public Subsidiary of a Foreign Company',
  FTC: 'Private Subsidiary of a Foreign Company',
  GAP: 'Public Company Limited by Guarantee',
  GAT: 'Private Company Limited by Guarantee',
  ULL: 'Public Company with Unlimited Liability',
  ULT: 'Private Company with Unlimited Liability',
}

export const COMPANY_TYPE_HINTS: Readonly<Record<string, string>> = {
  PVT: 'a private limited company is PTC',
  LTD: 'a public limited company is PLC',
  LLP: 'LLPs have an LLPIN such as AAB-1234, not a CIN',
}
