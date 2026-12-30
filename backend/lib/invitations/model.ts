import type { PackagePurchaseSnapshot } from '@/lib/commerce/model'

export type LocalizedText = Record<string, string>

export interface InvitationHost {
  id: string
  names: LocalizedText
  relationship?: LocalizedText
  displayRole?: LocalizedText
}

export interface InvitationVenue {
  name?: LocalizedText
  address?: LocalizedText
  latitude?: number
  longitude?: number
  mapUrl?: string
}

export interface InvitationEvent {
  id: string
  title: LocalizedText
  description?: LocalizedText
  /** Canonical UTC instant, serialized as ISO 8601 with a trailing Z. */
  startsAt: string
  /** Canonical UTC instant, serialized as ISO 8601 with a trailing Z. */
  endsAt?: string
  /** IANA zone used to display the event's local time. */
  timeZone: string
  venue?: InvitationVenue
}

export interface InvitationPhoto {
  id: string
  src: string
  alt: LocalizedText
  role?: string
}

export interface InvitationContent {
  defaultLocale: string
  hosts: InvitationHost[]
  events: InvitationEvent[]
  message: LocalizedText
  photos: InvitationPhoto[]
}

export interface InvitationDesign {
  paletteId: string
  paletteColors: string[]
  fontPairId: string
  headingFont: string
  bodyFont: string
  productOptions: Record<string, string | boolean | string[]>
}

export interface InvitationProject {
  id: string
  templateId: string
  templateVersion: number
  content: InvitationContent
  design: InvitationDesign
  packageSnapshot?: PackagePurchaseSnapshot
}
