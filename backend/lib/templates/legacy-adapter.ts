import { majorUnitsFromMoney, moneyFromMajorUnits } from '../commerce/money.ts'
import type { PackageOffer } from '@/lib/commerce/model'
import type { Culture, Language, Occasion, Style, Template } from '@/lib/types'
import type { AnimatedLayoutKey, CardLayoutKey, CardPageKind, WebsiteLayoutKey } from './layout-keys'
import type { CustomizationField, CustomizationItemField, TemplateDefinition, TemplateLocale } from './model'

const localeByLanguage: Record<Language, string> = {
  English: 'en',
  Hindi: 'hi',
  Tamil: 'ta',
  Telugu: 'te',
  Gujarati: 'gu',
  Marathi: 'mr',
  Bengali: 'bn',
}

const languageByLocale: Record<string, Language> = {
  en: 'English',
  hi: 'Hindi',
  ta: 'Tamil',
  te: 'Telugu',
  gu: 'Gujarati',
  mr: 'Marathi',
  bn: 'Bengali',
}

const legacyOccasions: Occasion[] = ['Wedding', 'Engagement', 'Mehndi', 'Sangeet', 'Birthday', 'Housewarming', 'Corporate']
const legacyCultures: Culture[] = ['North Indian', 'South Indian', 'Rajasthani', 'International', 'Universal']
const legacyStyles: Style[] = ['Royal', 'Traditional', 'Modern', 'Minimal', 'Festive', 'Art Deco', 'Whimsical']

function assertLegacyValue<T extends string>(value: string, options: T[], field: string): T {
  const match = options.find((option) => option === value)
  if (!match) throw new Error(`Template taxonomy "${field}" has unsupported value "${value}".`)
  return match
}

const lightArtworkImages = new Set([
  '/images/tpl-minimal-garden.webp',
  '/images/tpl-birthday.webp',
  '/images/tpl-marigold-mehndi.webp',
  '/images/tpl-griha-pravesh.webp',
])

const familyBySlug: Record<string, string> = {
  'jharokha-emerald': 'family-jharokha-emerald',
  'jharokha-reveal': 'family-jharokha-emerald',
  'udaipur-palace': 'family-jharokha-emerald',
  'thoranam-kanchi': 'family-kanchi-silk',
  'kanchi-silk': 'family-kanchi-silk',
  'olive-grove': 'family-olive-grove',
  'garden-vows': 'family-olive-grove',
  'toran-griha-pravesh': 'family-toran-doorway',
  'kalash-blessings': 'family-toran-doorway',
  'genda-phool-mehndi': 'family-genda-mehndi',
  'sangeet-nights': 'family-genda-mehndi',
  'midnight-deco': 'family-midnight-deco',
  'midnight-soiree': 'family-midnight-deco',
}

const fontPairByFamily: Record<string, string> = {
  'family-jharokha-emerald': 'font-royal-editorial',
  'family-kanchi-silk': 'font-south-traditional',
  'family-olive-grove': 'font-minimal-editorial',
  'family-toran-doorway': 'font-traditional-editorial',
  'family-genda-mehndi': 'font-festive-serif',
  'family-midnight-deco': 'font-art-deco',
}

/** Template-specific layout compositions, keyed by slug. */
const cardLayoutBySlug: Record<string, { layoutKey: CardLayoutKey; pages: CardPageKind[] }> = {
  'jharokha-emerald': { layoutKey: 'card-palace-arch', pages: ['cover', 'celebration', 'venue', 'message'] },
  'thoranam-kanchi': { layoutKey: 'card-silk-border', pages: ['cover', 'celebration', 'blessing'] },
  'olive-grove': { layoutKey: 'card-editorial-minimal', pages: ['cover', 'details'] },
  'toran-griha-pravesh': { layoutKey: 'card-doorway-blessing', pages: ['cover', 'details'] },
  'noir-laurel': { layoutKey: 'card-noir-grid', pages: ['cover', 'agenda'] },
}

const animatedLayoutBySlug: Record<string, AnimatedLayoutKey> = {
  'genda-phool-mehndi': 'anim-marigold-bloom',
  'jharokha-reveal': 'anim-palace-reveal',
  'midnight-deco': 'anim-deco-fan',
  'skyward-first-birthday': 'anim-skyward-balloons',
  'kalash-blessings': 'anim-diya-doorway',
}

const websiteLayoutBySlug: Record<string, WebsiteLayoutKey> = {
  'udaipur-palace': 'site-palace-journal',
  'kanchi-silk': 'site-silk-muhurtham',
  'garden-vows': 'site-garden-editorial',
  'sangeet-nights': 'site-festive-lineup',
  'midnight-soiree': 'site-deco-soiree',
}

function createCustomizationFields(
  template: Template,
  locales: TemplateLocale[],
  paletteId: string,
  fontPairId: string,
): CustomizationField[] {
  const supportedLocales = locales.filter((locale) => locale.previewAvailable).map((locale) => locale.code)
  const hostItemFields: CustomizationItemField[] = [
    { id: 'name', label: 'Name', binding: 'host.name', type: 'text', required: true, supportedLocales, constraints: { maxLength: 80 } },
    { id: 'relationship', label: 'Relationship or role', binding: 'host.relationship', type: 'text', required: false, supportedLocales, constraints: { maxLength: 80 } },
  ]
  const eventItemFields: CustomizationItemField[] = [
    { id: 'title', label: 'Event title', binding: 'event.title', type: 'text', required: true, supportedLocales, constraints: { maxLength: 100 } },
    { id: 'description', label: 'Description', binding: 'event.description', type: 'textarea', required: false, supportedLocales, constraints: { maxLength: 400 } },
    { id: 'date', label: 'Local date', binding: 'event.date', type: 'date', required: true },
    { id: 'time', label: 'Local time', binding: 'event.time', type: 'time', required: true },
    {
      id: 'time-zone',
      label: 'Time zone',
      binding: 'event.timeZone',
      type: 'select',
      required: true,
      options: ['Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'Europe/Paris', 'America/New_York', 'America/Los_Angeles', 'Australia/Sydney', 'UTC'],
    },
    { id: 'venue-name', label: 'Venue name', binding: 'event.venue.name', type: 'text', required: false, supportedLocales, constraints: { maxLength: 120 } },
    { id: 'venue-address', label: 'Venue address', binding: 'event.venue.address', type: 'text', required: false, supportedLocales, constraints: { maxLength: 240 } },
    { id: 'map-url', label: 'Map URL', binding: 'event.venue.mapUrl', type: 'text', required: false, constraints: { maxLength: 500 } },
  ]
  const fields: CustomizationField[] = [
    {
      id: 'hosts',
      label: 'Hosts',
      binding: 'hosts',
      type: 'repeatable-hosts',
      required: true,
      supportedLocales,
      helpText: 'Add each host and their relationship or display role.',
      constraints: { minItems: 1 },
      itemFields: hostItemFields,
    },
    {
      id: 'events',
      label: 'Events',
      binding: 'events',
      type: 'repeatable-events',
      required: true,
      supportedLocales,
      helpText: 'Each event keeps its own date, time zone and venue.',
      constraints: { minItems: 1 },
      itemFields: eventItemFields,
    },
    {
      id: 'message',
      label: 'Invitation message',
      binding: 'message',
      type: 'textarea',
      required: false,
      supportedLocales,
      constraints: { maxLength: 600 },
    },
    {
      id: 'locale',
      label: 'Preview language',
      binding: 'locale',
      type: 'select',
      required: true,
      options: supportedLocales,
      helpText: 'Only languages with sample preview content are selectable.',
    },
    { id: 'palette', label: 'Colour palette', binding: 'theme.palette', type: 'palette', required: true, options: [paletteId] },
    { id: 'font', label: 'Typography', binding: 'theme.fontPair', type: 'font', required: true, options: [fontPairId] },
  ]

  if (template.animated || template.website) {
    fields.push({
      id: 'photos',
      label: 'Photos',
      binding: 'photos',
      type: 'image',
      required: false,
      helpText: 'Choose a sample image. Uploading files is unavailable in this prototype.',
    })
  }
  if (template.animated) {
    fields.push({ id: 'animated-audio', label: 'Audio option', binding: 'animated.audio', type: 'toggle', required: false })
  }
  if (template.website) {
    fields.push({
      id: 'website-sections',
      label: 'Website sections',
      binding: 'website.sections',
      type: 'multi-select',
      required: false,
      options: template.website.sections,
    })
  }
  return fields
}

export function legacyTemplateToDefinition(template: Template): TemplateDefinition {
  const locales = template.languages.map((language) => {
    const code = localeByLanguage[language]
    if (!code) throw new Error(`Template "${template.id}" uses an unmapped language "${language}".`)
    const previewAvailable = code === 'en' || (code === 'hi' && template.product === 'digital-card')
    return {
      code,
      contentStatus: previewAvailable ? 'sample-available' as const : 'typesetting-only' as const,
      previewAvailable,
    }
  })
  const familyId = familyBySlug[template.slug]
  const fontPairId = familyId
    ? fontPairByFamily[familyId]
    : `font-${template.style.toLowerCase().replace(/\s+/g, '-')}`
  const paletteId = `${template.id}-palette`
  const supportedLocales = locales.filter((locale) => locale.previewAvailable).map((locale) => locale.code)

  const common = {
    schemaVersion: 1 as const,
    id: template.id,
    slug: template.slug,
    name: template.name,
    occasion: template.occasion,
    culture: template.culture,
    style: template.style,
    designer: template.designer,
    summary: template.summary,
    features: [...template.features],
    locales,
    previewAssets: [
      {
        id: `${template.id}-primary`,
        role: 'hero' as const,
        src: template.image,
        alt: `${template.name} invitation preview`,
        tone: lightArtworkImages.has(template.image) ? 'light' as const : 'dark' as const,
      },
    ],
    theme: {
      palettes: [{ id: paletteId, name: 'Original palette', colors: [...template.palette] }],
      defaultPaletteId: paletteId,
      fontPairs: [
        {
          id: fontPairId,
          headingFont: 'Cormorant Garamond',
          bodyFont: 'Manrope',
          supportedLocales,
        },
      ],
      defaultFontPairId: fontPairId,
    },
    customization: { fields: createCustomizationFields(template, locales, paletteId, fontPairId) },
    familyId,
    version: 1,
    status: 'published' as const,
    featured: Boolean(template.editorsPick),
    isNew: Boolean(template.isNew),
    rank: template.rank,
  }

  const cardLayout = cardLayoutBySlug[template.slug]
  const defaultCardPages: CardPageKind[] = ['cover', 'celebration', 'venue', 'message']
  const cardPages = cardLayout && cardLayout.pages.length === template.digital?.pages
    ? cardLayout.pages
    : Array.from({ length: template.digital?.pages ?? 1 }, (_, index) => defaultCardPages[index % defaultCardPages.length])

  switch (template.product) {
    case 'digital-card':
      if (!template.digital || template.animated || template.website) {
        throw new Error(`Legacy template "${template.id}" must define only a digital-card product specification.`)
      }
      return {
        ...common,
        product: 'digital-card',
        spec: {
          layoutKey: cardLayout?.layoutKey ?? 'card-suite-v1',
          formats: [...template.digital.formats],
          pageCount: template.digital.pages,
          aspectRatio: template.digital.aspect,
          pages: cardPages,
        },
      }
    case 'animated':
      if (!template.animated || template.digital || template.website) {
        throw new Error(`Legacy template "${template.id}" must define only an animated product specification.`)
      }
      return {
        ...common,
        product: 'animated',
        spec: {
          layoutKey: animatedLayoutBySlug[template.slug] ?? 'scene-sequence-v1',
          durationSeconds: template.animated.durationSec,
          scenes: [...template.animated.scenes],
          hasMusic: template.animated.music,
        },
      }
    case 'website':
      if (!template.website || template.digital || template.animated) {
        throw new Error(`Legacy template "${template.id}" must define only a website product specification.`)
      }
      return {
        ...common,
        product: 'website',
        spec: {
          layoutKey: websiteLayoutBySlug[template.slug] ?? 'invitation-site-v1',
          sections: [...template.website.sections],
          rsvp: template.website.rsvp,
          eventCount: template.website.events,
        },
      }
  }
}

export function templateDefinitionToLegacy(
  template: TemplateDefinition,
  offer: PackageOffer | undefined,
): Template {
  if (!offer || offer.templateId !== template.id) {
    throw new Error(`Template "${template.id}" has no matching package offer for the legacy catalogue view.`)
  }

  const inrPrice = offer.prices.find((price) => price.currency === 'INR')
  if (!inrPrice) {
    throw new Error(`Template "${template.id}" has no INR price required by the legacy catalogue view.`)
  }

  const base: Template = {
    id: template.id,
    slug: template.slug,
    name: template.name,
    product: template.product,
    occasion: assertLegacyValue(template.occasion, legacyOccasions, 'occasion'),
    culture: assertLegacyValue(template.culture, legacyCultures, 'culture'),
    style: assertLegacyValue(template.style, legacyStyles, 'style'),
    languages: template.locales.map((locale) => {
      const language = languageByLocale[locale.code]
      if (!language) throw new Error(`Template "${template.id}" has an unmapped locale "${locale.code}".`)
      return language
    }),
    price: { amount: majorUnitsFromMoney(inrPrice), currency: 'INR' },
    image: template.previewAssets[0].src,
    palette: [...template.theme.palettes[0].colors],
    designer: template.designer,
    summary: template.summary,
    features: [...template.features],
    ...(template.featured ? { editorsPick: true } : {}),
    ...(template.isNew ? { isNew: true } : {}),
    rank: template.rank,
  }

  switch (template.product) {
    case 'digital-card':
      return {
        ...base,
        digital: {
          formats: [...template.spec.formats],
          pages: template.spec.pageCount,
          aspect: template.spec.aspectRatio,
        },
      }
    case 'animated':
      return {
        ...base,
        animated: {
          durationSec: template.spec.durationSeconds,
          scenes: [...template.spec.scenes],
          music: template.spec.hasMusic,
        },
      }
    case 'website':
      return {
        ...base,
        website: {
          sections: [...template.spec.sections],
          rsvp: template.spec.rsvp,
          events: template.spec.eventCount,
        },
      }
  }
}

export function legacyPriceToMoney(template: Template) {
  return moneyFromMajorUnits(template.price.amount, template.price.currency)
}
