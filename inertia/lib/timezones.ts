const FALLBACK_TIMEZONES = [
  'UTC',
  'Pacific/Auckland',
  'Pacific/Chatham',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Australia/Brisbane',
  'Australia/Adelaide',
  'Australia/Perth',
  'Pacific/Fiji',
  'Pacific/Tongatapu',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Hong_Kong',
  'Asia/Singapore',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Africa/Johannesburg',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Sao_Paulo',
]

function supportedTimeZones() {
  const intl = Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] }
  if (typeof intl.supportedValuesOf === 'function') {
    return intl.supportedValuesOf('timeZone')
  }
  return FALLBACK_TIMEZONES
}

const COUNTRY_TIMEZONES: Record<string, string[]> = {
  au: [
    'Australia/Sydney',
    'Australia/Melbourne',
    'Australia/Brisbane',
    'Australia/Adelaide',
    'Australia/Darwin',
    'Australia/Perth',
    'Australia/Hobart',
  ],
  us: [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Phoenix',
    'America/Los_Angeles',
    'America/Anchorage',
    'Pacific/Honolulu',
  ],
  ca: [
    'America/St_Johns',
    'America/Halifax',
    'America/Toronto',
    'America/Winnipeg',
    'America/Edmonton',
    'America/Vancouver',
  ],
  br: ['America/Sao_Paulo', 'America/Manaus', 'America/Fortaleza', 'America/Noronha'],
  mx: ['America/Mexico_City', 'America/Cancun', 'America/Chihuahua', 'America/Tijuana'],
  ru: [
    'Europe/Moscow',
    'Europe/Kaliningrad',
    'Asia/Yekaterinburg',
    'Asia/Novosibirsk',
    'Asia/Vladivostok',
  ],
  id: ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'],
  nz: ['Pacific/Auckland', 'Pacific/Chatham'],
  es: ['Europe/Madrid', 'Atlantic/Canary'],
  pt: ['Europe/Lisbon', 'Atlantic/Azores', 'Atlantic/Madeira'],
  cd: ['Africa/Kinshasa', 'Africa/Lubumbashi'],
  kz: ['Asia/Almaty', 'Asia/Aqtobe', 'Asia/Aqtau'],
  mn: ['Asia/Ulaanbaatar', 'Asia/Hovd', 'Asia/Choibalsan'],
  gl: ['America/Nuuk', 'America/Danmarkshavn', 'America/Scoresbysund', 'America/Thule'],
  pf: ['Pacific/Tahiti', 'Pacific/Marquesas', 'Pacific/Gambier'],
  ki: ['Pacific/Tarawa', 'Pacific/Kanton', 'Pacific/Kiritimati'],
  fm: ['Pacific/Chuuk', 'Pacific/Pohnpei', 'Pacific/Kosrae'],
  um: ['Pacific/Midway', 'Pacific/Wake'],
}

export function timezonesForCountry(iso2: string, fallback?: string) {
  const code = iso2.trim().toLowerCase()
  const zones = COUNTRY_TIMEZONES[code]
  if (zones?.length) return zones
  return fallback ? [fallback] : []
}

export function timezoneOptionsForCountry(iso2: string, fallback?: string, current?: string) {
  const zones = timezonesForCountry(iso2, fallback)
  const options = zones.map((zone) => ({
    value: zone,
    label: zone.replaceAll('_', ' '),
  }))
  if (current && !options.some((option) => option.value === current)) {
    return [{ value: current, label: current.replaceAll('_', ' ') }, ...options]
  }
  return options
}

export function timezoneSelectOptions(current?: string) {
  const zones = ['UTC', ...supportedTimeZones().filter((zone) => zone !== 'UTC')]
  const unique = Array.from(new Set(zones))
  const options = unique.map((zone) => ({
    value: zone,
    label: zone.replaceAll('_', ' '),
  }))
  if (current && !options.some((option) => option.value === current)) {
    return [{ value: current, label: current.replaceAll('_', ' ') }, ...options]
  }
  return options
}
