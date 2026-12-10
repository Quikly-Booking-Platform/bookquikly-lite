const DIAL_CODES: Record<string, string> = {
  nz: '+64',
  au: '+61',
  gb: '+44',
  us: '+1',
  ca: '+1',
  ie: '+353',
  za: '+27',
  in: '+91',
  sg: '+65',
  my: '+60',
  ph: '+63',
  hk: '+852',
  jp: '+81',
  kr: '+82',
  cn: '+86',
  de: '+49',
  fr: '+33',
  it: '+39',
  es: '+34',
  nl: '+31',
  be: '+32',
  ch: '+41',
  at: '+43',
  se: '+46',
  no: '+47',
  dk: '+45',
  fi: '+358',
  pt: '+351',
  pl: '+48',
  ae: '+971',
  sa: '+966',
  br: '+55',
  mx: '+52',
  ar: '+54',
  fj: '+679',
  pg: '+675',
  ws: '+685',
  to: '+676',
  ck: '+682',
}

export function dialCodeForCountry(iso2?: string) {
  return DIAL_CODES[(iso2 || '').toLowerCase()] || '+64'
}

export function dialCodeOptions(current?: string) {
  const codes = Array.from(new Set(Object.values(DIAL_CODES))).sort(
    (a, b) => Number(a.slice(1)) - Number(b.slice(1))
  )
  if (current && !codes.includes(current)) return [current, ...codes]
  return codes
}
