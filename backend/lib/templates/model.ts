import type { DeliveryEstimate, LinkValidity, MoneyAmount, PackageDefinition, PackageOffer, PackagePurchaseSnapshot, RevisionPolicy } from '@/lib/commerce/model'
import type { InvitationContent, InvitationProject } from '@/lib/invitations/model'
import type { AnimatedLayoutKey, CardLayoutKey, CardPageKind, WebsiteLayoutKey } from './layout-keys'

export type TemplateProduct = 'digital-card' | 'animated' | 'website'
export type TemplateStatus = 'draft' | 'in-review' | 'published' | 'archived'

export interface TemplateLocale {
  code: string
  contentStatus: 'sample-available' | 'typesetting-only'
  previewAvailable: boolean
}

export interface TemplatePreviewAsset {
  id: string
  role: 'thumbnail' | 'hero' | 'page' | 'poster' | 'screenshot'
  src: string
  alt: string
  /** Artwork brightness, used to pick legible overlay text. Defaults to a palette-derived guess when absent. */
  tone?: 'light' | 'dark'
}

export interface FontPairDefinition {
  id: string
  headingFont: string
  bodyFont: string
  supportedLocales: string[]
}

export interface TemplateTheme {
  palettes: PaletteDefinition[]
  defaultPaletteId: string
  fontPairs: FontPairDefinition[]
  defaultFontPairId: string
}

export interface PaletteDefinition {
  id: string
  name: string
  colors: string[]
}

export type CustomizationFieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'time'
  | 'date-time'
  | 'select'
  | 'palette'
  | 'font'
  | 'image'
  | 'repeatable-hosts'
  | 'repeatable-events'
  | 'multi-select'
  | 'toggle'

export type CustomizationBinding =
  | 'hosts'
  | 'events'
  | 'message'
  | 'photos'
  | 'locale'
  | 'theme.palette'
  | 'theme.fontPair'
  | 'website.sections'
  | 'animated.audio'

export type CustomizationItemBinding =
  | 'host.name'
  | 'host.relationship'
  | 'event.title'
  | 'event.description'
  | 'event.date'
  | 'event.time'
  | 'event.dateTime'
  | 'event.timeZone'
  | 'event.venue.name'
  | 'event.venue.address'
  | 'event.venue.mapUrl'

export interface CustomizationItemField {
  id: string
  label: string
  binding: CustomizationItemBinding
  type: 'text' | 'textarea' | 'date' | 'time' | 'date-time' | 'select'
  required: boolean
  options?: string[]
  supportedLocales?: string[]
  helpText?: string
  constraints?: {
    minLength?: number
    maxLength?: number
  }
}

export interface CustomizationField {
  id: string
  label: string
  binding: CustomizationBinding
  type: CustomizationFieldType
  required: boolean
  options?: string[]
  supportedLocales?: string[]
  helpText?: string
  itemFields?: CustomizationItemField[]
  constraints?: {
    minLength?: number
    maxLength?: number
    minItems?: number
    maxItems?: number
  }
}

export interface CustomizationSchema {
  fields: CustomizationField[]
}

export interface TemplateBase {
  schemaVersion: 1
  id: string
  slug: string
  name: string
  occasion: string
  culture: string
  style: string
  designer: string
  summary: string
  features: string[]
  locales: TemplateLocale[]
  previewAssets: TemplatePreviewAsset[]
  theme: TemplateTheme
  customization: CustomizationSchema
  familyId?: string
  version: number
  status: TemplateStatus
  featured: boolean
  isNew: boolean
  rank: number
}

export interface DigitalCardLayout {
  layoutKey: CardLayoutKey
  formats: string[]
  pageCount: number
  aspectRatio: string
  /** Ordered page composition — length must equal pageCount. */
  pages: CardPageKind[]
}

export interface AnimatedLayout {
  layoutKey: AnimatedLayoutKey
  durationSeconds: number
  scenes: string[]
  hasMusic: boolean
}

export interface WebsiteLayout {
  layoutKey: WebsiteLayoutKey
  sections: string[]
  rsvp: boolean
  eventCount: number
}

export type TemplateDefinition =
  | (TemplateBase & { product: 'digital-card'; spec: DigitalCardLayout })
  | (TemplateBase & { product: 'animated'; spec: AnimatedLayout })
  | (TemplateBase & { product: 'website'; spec: WebsiteLayout })

export interface TemplateFamily {
  id: string
  name: string
  version: number
  visualIdentity: {
    palette: string[]
    fontPairId: string
    motifs: string[]
  }
}

export interface TemplateCatalogData {
  templates: TemplateDefinition[]
  families: TemplateFamily[]
  packages: PackageDefinition[]
  offers: PackageOffer[]
}

export type {
  DeliveryEstimate,
  InvitationContent,
  InvitationProject,
  LinkValidity,
  MoneyAmount,
  PackageDefinition,
  PackageOffer,
  PackagePurchaseSnapshot,
  RevisionPolicy,
}
