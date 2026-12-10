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
