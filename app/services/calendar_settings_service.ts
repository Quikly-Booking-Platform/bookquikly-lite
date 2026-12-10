import SettingRepository from '#repositories/setting_repository'
import { decryptSecret, encryptSecret } from '#utils/secret_box'

export type CalendarSettings = {
  slotMinutes: number
  weekStartsOn: number
  bookingGapMinutes: number
  bookingEmailDelayMinutes: number
  defaultView: 'day' | '3day' | 'week' | 'month' | 'agenda'
  scheduleMode: 'staff' | 'service'
  hoursPadding: number
  showTimezone: boolean
  hideStaffWithoutSchedule: boolean
}

export const defaultCalendarSettings: CalendarSettings = {
  slotMinutes: 15,
  weekStartsOn: 1,
  bookingGapMinutes: 5,
  bookingEmailDelayMinutes: 5,
  defaultView: 'week',
  scheduleMode: 'staff',
  hoursPadding: 0,
  showTimezone: false,
  hideStaffWithoutSchedule: false,
}

const allowedSlots = [5, 10, 15, 20, 30, 60]
const allowedViews = ['day', '3day', 'week', 'month', 'agenda'] as const

function normalize(input: Partial<CalendarSettings> | null): CalendarSettings {
  const next = { ...defaultCalendarSettings, ...(input || {}) }
  return {
    slotMinutes: allowedSlots.includes(Number(next.slotMinutes))
      ? Number(next.slotMinutes)
      : defaultCalendarSettings.slotMinutes,
    weekStartsOn: Number(next.weekStartsOn) === 0 ? 0 : 1,
    bookingGapMinutes: Math.max(0, Number(next.bookingGapMinutes) || 0),
    bookingEmailDelayMinutes: Math.max(0, Number(next.bookingEmailDelayMinutes) || 0),
    defaultView: allowedViews.includes(next.defaultView) ? next.defaultView : 'week',
    scheduleMode: next.scheduleMode === 'service' ? 'service' : 'staff',
    hoursPadding: Math.min(6, Math.max(0, Number(next.hoursPadding) || 0)),
    showTimezone: Boolean(next.showTimezone),
    hideStaffWithoutSchedule: Boolean(next.hideStaffWithoutSchedule),
  }
}

export default class CalendarSettingsService {
  static async show(businessId: string): Promise<CalendarSettings> {
    const row = await SettingRepository.find(businessId, 'calendar')
    if (!row) return { ...defaultCalendarSettings }
    try {
      return normalize(JSON.parse(decryptSecret(row.valueEncrypted)))
    } catch {
      return { ...defaultCalendarSettings }
    }
  }

  static async update(businessId: string, payload: Partial<CalendarSettings>) {
    const current = await this.show(businessId)
    const next = normalize({ ...current, ...payload })
    await SettingRepository.upsert(businessId, 'calendar', encryptSecret(JSON.stringify(next)))
    return next
  }
}
