import type { InvitationEvent } from './model'

interface LocalDateTime {
  date: string
  time: string
}

function localParts(instant: Date, timeZone: string): LocalDateTime | undefined {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(instant)
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
    if (!values.year || !values.month || !values.day || !values.hour || !values.minute) return undefined
    return {
      date: `${values.year}-${values.month}-${values.day}`,
      time: `${values.hour}:${values.minute}`,
    }
  } catch {
    return undefined
  }
}

export function getEventLocalDateTime(event: Pick<InvitationEvent, 'startsAt' | 'timeZone'>): LocalDateTime {
  const parts = localParts(new Date(event.startsAt), event.timeZone)
  if (!parts) throw new RangeError(`Cannot format event time in zone "${event.timeZone}".`)
  return parts
}

export function localDateTimeToUtc(date: string, time: string, timeZone: string): string | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(`${date}T${time}`)
  if (!match) return undefined

  const [, yearText, monthText, dayText, hourText, minuteText] = match
  const desired = Date.UTC(Number(yearText), Number(monthText) - 1, Number(dayText), Number(hourText), Number(minuteText))
  const verifiedDate = new Date(desired)
  if (
    verifiedDate.getUTCFullYear() !== Number(yearText) ||
    verifiedDate.getUTCMonth() !== Number(monthText) - 1 ||
    verifiedDate.getUTCDate() !== Number(dayText) ||
    Number(hourText) > 23 ||
    Number(minuteText) > 59
  ) {
    return undefined
  }

  let candidate = desired
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = localParts(new Date(candidate), timeZone)
    if (!parts) return undefined
    if (parts.date === date && parts.time === time) return new Date(candidate).toISOString()

    const [localYear, localMonth, localDay] = parts.date.split('-').map(Number)
    const [localHour, localMinute] = parts.time.split(':').map(Number)
    const representedAsUtc = Date.UTC(localYear, localMonth - 1, localDay, localHour, localMinute)
    candidate += desired - representedAsUtc
  }
  return undefined
}

export function formatEventDateTime(
  event: Pick<InvitationEvent, 'startsAt' | 'timeZone'>,
  locale: string,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' },
): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: event.timeZone }).format(new Date(event.startsAt))
}
