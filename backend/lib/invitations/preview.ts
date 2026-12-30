import type { TemplateDefinition, TemplatePreviewAsset } from '@/lib/templates/model'
import type { InvitationContent, InvitationDesign } from './model'

export const PRODUCT_OPTION_COVER_PHOTO = 'preview.coverPhotoId'
export const PRODUCT_OPTION_WEBSITE_SECTIONS = 'website.sections'
export const PRODUCT_OPTION_ANIMATED_AUDIO = 'animated.audio'

export type EditorStep = 'details' | 'events' | 'style' | 'photos' | 'product'

export const previewLocaleNames: Record<string, string> = {
  en: 'English',
  hi: 'हिन्दी',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  gu: 'ગુજરાતી',
  mr: 'मराठी',
  bn: 'বাংলা',
}

export function previewLocaleName(code: string): string {
  return previewLocaleNames[code] ?? code
}

export function previewLocales(template: TemplateDefinition): string[] {
  return template.locales.filter((locale) => locale.previewAvailable).map((locale) => locale.code)
}

export function getEditorSteps(template: TemplateDefinition): EditorStep[] {
  const bindings = new Set(template.customization.fields.map((field) => field.binding))
  return [
    ...(bindings.has('hosts') || bindings.has('message') || bindings.has('locale') ? ['details' as const] : []),
    ...(bindings.has('events') ? ['events' as const] : []),
    ...(bindings.has('theme.palette') || bindings.has('theme.fontPair') ? ['style' as const] : []),
    ...(bindings.has('photos') ? ['photos' as const] : []),
    ...(bindings.has('website.sections') || bindings.has('animated.audio') ? ['product' as const] : []),
  ]
}

export function resolvePreviewLocale(template: TemplateDefinition, content: InvitationContent): string {
  return template.locales.some((locale) => locale.code === content.defaultLocale && locale.previewAvailable)
    ? content.defaultLocale
    : previewLocales(template)[0] ?? template.locales[0]?.code ?? 'en'
}

export function heroPreviewAsset(template: TemplateDefinition): TemplatePreviewAsset | undefined {
  return template.previewAssets.find((asset) => asset.role === 'hero') ?? template.previewAssets[0]
}

export function resolvePreviewImage(template: TemplateDefinition, content: InvitationContent, design: InvitationDesign): string {
  const selectedPhotoId = design.productOptions[PRODUCT_OPTION_COVER_PHOTO]
  const photo = typeof selectedPhotoId === 'string'
    ? content.photos.find((item) => item.id === selectedPhotoId)
    : undefined
  return photo?.src ?? heroPreviewAsset(template)?.src ?? '/images/hero.webp'
}

function relativeLuminance(hex: string): number {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex)
  if (!match) return 0
  const channel = (value: string) => {
    const srgb = parseInt(value, 16) / 255
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = [channel(match[1]), channel(match[2]), channel(match[3])]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function isLightPalette(colors: string[]): boolean {
  if (!colors.length) return false
  const average = colors.reduce((sum, color) => sum + relativeLuminance(color), 0) / colors.length
  return average > 0.5
}

/** Whether the template artwork is light enough to need dark overlay text. */
export function isLightArtwork(template: TemplateDefinition): boolean {
  const asset = heroPreviewAsset(template)
  if (asset?.tone) return asset.tone === 'light'
  return isLightPalette(template.theme.palettes.find((palette) => palette.id === template.theme.defaultPaletteId)?.colors ?? [])
}

export interface ResolvedPreviewTheme {
  paletteId: string
  paletteColors: string[]
  fontPairId: string
  headingFont: string
  bodyFont: string
  isLight: boolean
}

export function resolvePreviewTheme(template: TemplateDefinition, design: InvitationDesign): ResolvedPreviewTheme {
  const fallbackPalette = template.theme.palettes.find((palette) => palette.id === template.theme.defaultPaletteId)
  const fallbackFontPair = template.theme.fontPairs.find((pair) => pair.id === template.theme.defaultFontPairId)
  const palette = template.theme.palettes.find((item) => item.id === design.paletteId) ?? fallbackPalette
  const fontPair = template.theme.fontPairs.find((item) => item.id === design.fontPairId) ?? fallbackFontPair
  if (!palette || !fontPair) {
    throw new Error(`Template "${template.id}" has an invalid default theme selection.`)
  }
  return {
    paletteId: palette.id,
    paletteColors: [...palette.colors],
    fontPairId: fontPair.id,
    headingFont: fontPair.headingFont,
    bodyFont: fontPair.bodyFont,
    isLight: isLightArtwork(template),
  }
}

/** Website sections actually rendered, honouring stored selections and the mandatory Cover. */
export function getWebsiteSectionSelection(template: TemplateDefinition, design: InvitationDesign): string[] {
  if (template.product !== 'website') return []
  const stored = design.productOptions[PRODUCT_OPTION_WEBSITE_SECTIONS]
  const storedList = Array.isArray(stored)
    ? stored.filter((section): section is string => typeof section === 'string' && template.spec.sections.includes(section))
    : [...template.spec.sections]
  return [...new Set([...(template.spec.sections.includes('Cover') ? ['Cover'] : []), ...storedList])]
}
