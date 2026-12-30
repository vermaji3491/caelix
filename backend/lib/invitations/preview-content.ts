import type { CardPageKind } from '@/lib/templates/layout-keys'
import type { InvitationContent, InvitationEvent } from './model'
import { formatEventDateTime } from './date-time.ts'

export interface PreviewText {
  kicker?: string
  title: string
  subtitle?: string
  detail?: string
}

export interface WebsiteEventPreview {
  id: string
  title: string
  description: string
  dateTime: string
  venue: string
  address: string
  mapUrl?: string
}

export interface WebsitePreviewContent {
  hosts: string
  message: string
  events: WebsiteEventPreview[]
  photos: InvitationContent['photos']
}

function localizedText(values: Record<string, string>, locale: string, defaultLocale: string): string {
  return values[locale] ?? values[defaultLocale] ?? Object.values(values)[0] ?? ''
}

function hostNames(content: InvitationContent, locale: string): string {
  return content.hosts.map((host) => localizedText(host.names, locale, content.defaultLocale)).filter(Boolean).join(' & ')
}

function eventVenue(event: InvitationEvent, locale: string, defaultLocale: string): string {
  return localizedText(event.venue?.name ?? {}, locale, defaultLocale)
}

export function getCardPageText(content: InvitationContent, page: number, locale: string): PreviewText {
  const hosts = hostNames(content, locale)
  const firstEvent = content.events[0]
  const firstVenue = firstEvent ? eventVenue(firstEvent, locale, content.defaultLocale) : ''
  const firstDate = firstEvent ? formatEventDateTime(firstEvent, locale, { day: 'numeric', month: 'short', year: 'numeric' }) : ''
  const eventTitles = content.events
    .map((event) => localizedText(event.title, locale, content.defaultLocale))
    .filter(Boolean)

  if (page === 0) {
    return { kicker: 'Together with their families', title: hosts || 'Your hosts', subtitle: firstDate, detail: firstVenue }
  }
  if (page === 1) {
    return { kicker: 'The celebrations', title: eventTitles.join(' · ') || 'Event details', detail: firstVenue }
  }
  if (page === 2 && firstEvent) {
    return {
      kicker: localizedText(firstEvent.title, locale, content.defaultLocale),
      title: firstVenue || 'Venue details',
      subtitle: formatEventDateTime(firstEvent, locale),
      detail: localizedText(firstEvent.venue?.address ?? {}, locale, content.defaultLocale),
    }
  }
  return {
    kicker: 'With love',
    title: localizedText(content.message, locale, content.defaultLocale) || hosts || 'You are invited',
    detail: hosts,
  }
}

export function getAnimatedSceneText(
  content: InvitationContent,
  sceneIndex: number,
  locale: string,
): PreviewText {
  const event = content.events[Math.floor(sceneIndex / 3) % Math.max(content.events.length, 1)]
  if (sceneIndex === 0 || !event) {
    return { kicker: 'With the blessings of our families', title: hostNames(content, locale) || 'Your hosts' }
  }
  if (sceneIndex % 3 === 1) {
    return {
      kicker: 'You are invited to celebrate',
      title: localizedText(event.title, locale, content.defaultLocale) || 'Event details',
      subtitle: formatEventDateTime(event, locale),
    }
  }
  if (sceneIndex % 3 === 2) {
    return {
      kicker: 'The celebration',
      title: eventVenue(event, locale, content.defaultLocale) || 'Venue details',
      detail: localizedText(event.venue?.address ?? {}, locale, content.defaultLocale),
    }
  }
  return { kicker: 'A personal invitation', title: localizedText(content.message, locale, content.defaultLocale) || hostNames(content, locale) }
}

export interface CardEventLine {
  title: string
  dateTime: string
  venue: string
  address: string
  mapUrl?: string
}

/** Structured content for one card page, resolved by semantic page kind. */
export interface CardPageModel {
  kind: CardPageKind
  kicker?: string
  title: string
  subtitle?: string
  detail?: string
  hosts: string
  hostLines: { name: string; role: string }[]
  message: string
  events: CardEventLine[]
}

function hostLines(content: InvitationContent, locale: string): { name: string; role: string }[] {
  return content.hosts.map((host) => ({
    name: localizedText(host.names, locale, content.defaultLocale),
    role: localizedText(host.relationship ?? host.displayRole ?? {}, locale, content.defaultLocale),
  })).filter((line) => line.name)
}

function eventLines(content: InvitationContent, locale: string): CardEventLine[] {
  return content.events.map((event) => ({
    title: localizedText(event.title, locale, content.defaultLocale),
    dateTime: formatEventDateTime(event, locale),
    venue: eventVenue(event, locale, content.defaultLocale),
    address: localizedText(event.venue?.address ?? {}, locale, content.defaultLocale),
    ...(event.venue?.mapUrl ? { mapUrl: event.venue.mapUrl } : {}),
  }))
}

/** Resolves the full content model for a card page kind — used by layout renderers. */
export function getCardPageModel(content: InvitationContent, kind: CardPageKind, locale: string): CardPageModel {
  const hosts = hostNames(content, locale)
  const lines = hostLines(content, locale)
  const events = eventLines(content, locale)
  const message = localizedText(content.message, locale, content.defaultLocale)
  const firstEvent = content.events[0]
  const firstVenue = firstEvent ? eventVenue(firstEvent, locale, content.defaultLocale) : ''
  const firstDate = firstEvent ? formatEventDateTime(firstEvent, locale, { day: 'numeric', month: 'short', year: 'numeric' }) : ''
  const eventTitles = events.map((event) => event.title).filter(Boolean)

  const base: CardPageModel = { kind, title: hosts || 'Your hosts', hosts, hostLines: lines, message, events }

  switch (kind) {
    case 'cover':
      return { ...base, kicker: 'Together with their families', title: hosts || 'Your hosts', subtitle: firstDate || undefined, detail: firstVenue || undefined }
    case 'hosts':
      return { ...base, kicker: 'Hosted by', title: hosts || 'Your hosts', detail: lines.map((line) => line.role).filter(Boolean).join(' · ') || undefined }
    case 'celebration':
      return { ...base, kicker: 'The celebrations', title: eventTitles.join(' · ') || 'Event details', detail: events.length > 1 ? `${events.length} ceremonies` : undefined }
    case 'venue': {
      const venueEvent = content.events.find((event) => event.venue?.name || event.venue?.address) ?? firstEvent
      const venueLine = venueEvent ? eventLines(content, locale).find((line) => line.title === localizedText(venueEvent.title, locale, content.defaultLocale)) : events[0]
      return {
        ...base,
        kicker: venueLine?.title || 'Venue details',
        title: venueLine?.venue || firstVenue || 'Venue details',
        subtitle: venueLine?.dateTime,
        detail: venueLine?.address || undefined,
      }
    }
    case 'message':
      return { ...base, kicker: 'With love', title: message || hosts || 'You are invited', detail: hosts || undefined }
    case 'blessing':
      return { ...base, kicker: 'With blessings', title: message || hosts || 'You are invited', detail: hosts || undefined }
    case 'details':
      return {
        ...base,
        kicker: 'The details',
        title: eventTitles[0] || 'Event details',
        subtitle: events.map((event) => `${event.title} — ${event.dateTime}`).join('\n') || undefined,
        detail: events.map((event) => event.venue).filter(Boolean).join(' · ') || undefined,
      }
    case 'agenda':
      return {
        ...base,
        kicker: 'Order of events',
        title: hosts || 'Your hosts',
        subtitle: undefined,
        detail: events.map((event, index) => `${index + 1}. ${event.title} · ${event.dateTime}`).join('\n') || undefined,
      }
    case 'gallery':
      return { ...base, kicker: 'In pictures', title: hosts || 'Your invitation', detail: message || undefined }
    default:
      return base
  }
}

export type WebsiteSectionKind =
  | 'cover'
  | 'story'
  | 'families'
  | 'events'
  | 'schedule'
  | 'muhurtham'
  | 'lineup'
  | 'evening'
  | 'travel'
  | 'stay'
  | 'gallery'
  | 'registry'
  | 'livestream'
  | 'dresscode'
  | 'requests'
  | 'faq'
  | 'rsvp'
  | 'other'

/** Normalizes a template-declared website section name into a semantic kind. */
export function websiteSectionKind(section: string): WebsiteSectionKind {
  const s = section.toLowerCase()
  if (s.includes('cover')) return 'cover'
  if (s.includes('story')) return 'story'
  if (s.includes('famil')) return 'families'
  if (s.includes('muhurtham')) return 'muhurtham'
  if (s.includes('line-up') || s.includes('lineup')) return 'lineup'
  if (s.includes('evening')) return 'evening'
  if (s.includes('schedule')) return 'schedule'
  if (s.includes('event')) return 'events'
  if (s.includes('travel') || s.includes('stay')) return 'travel'
  if (s.includes('gallery')) return 'gallery'
  if (s.includes('registry')) return 'registry'
  if (s.includes('live')) return 'livestream'
  if (s.includes('dress')) return 'dresscode'
  if (s.includes('request') || s.includes('song')) return 'requests'
  if (s.includes('faq')) return 'faq'
  if (s.includes('rsvp')) return 'rsvp'
  return 'other'
}

export function getWebsitePreviewContent(content: InvitationContent, locale: string): WebsitePreviewContent {
  return {
    hosts: hostNames(content, locale),
    message: localizedText(content.message, locale, content.defaultLocale),
    events: content.events.map((event) => ({
      id: event.id,
      title: localizedText(event.title, locale, content.defaultLocale),
      description: localizedText(event.description ?? {}, locale, content.defaultLocale),
      dateTime: formatEventDateTime(event, locale),
      venue: eventVenue(event, locale, content.defaultLocale),
      address: localizedText(event.venue?.address ?? {}, locale, content.defaultLocale),
      ...(event.venue?.mapUrl ? { mapUrl: event.venue.mapUrl } : {}),
    })),
    photos: content.photos,
  }
}
