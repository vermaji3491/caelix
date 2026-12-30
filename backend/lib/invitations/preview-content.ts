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
