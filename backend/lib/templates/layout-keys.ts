/**
 * Allowlisted layout keys and the layout manifest — the single source of truth
 * for which visual compositions exist per product. Renderer components live in
 * components/layouts/ and are resolved through components/layouts/registry.tsx;
 * unknown keys always fall back to the generic `*-v1` layout with a dev warning.
 */

export const CARD_LAYOUT_KEYS = [
  'card-palace-arch',
  'card-silk-border',
  'card-editorial-minimal',
  'card-doorway-blessing',
  'card-noir-grid',
  'card-suite-v1',
] as const
export type CardLayoutKey = (typeof CARD_LAYOUT_KEYS)[number]
export const FALLBACK_CARD_LAYOUT: CardLayoutKey = 'card-suite-v1'

export const ANIMATED_LAYOUT_KEYS = [
  'anim-marigold-bloom',
  'anim-palace-reveal',
  'anim-deco-fan',
  'anim-skyward-balloons',
  'anim-diya-doorway',
  'scene-sequence-v1',
] as const
export type AnimatedLayoutKey = (typeof ANIMATED_LAYOUT_KEYS)[number]
export const FALLBACK_ANIMATED_LAYOUT: AnimatedLayoutKey = 'scene-sequence-v1'

export const WEBSITE_LAYOUT_KEYS = [
  'site-palace-journal',
  'site-silk-muhurtham',
  'site-garden-editorial',
  'site-festive-lineup',
  'site-deco-soiree',
  'invitation-site-v1',
] as const
export type WebsiteLayoutKey = (typeof WEBSITE_LAYOUT_KEYS)[number]
export const FALLBACK_WEBSITE_LAYOUT: WebsiteLayoutKey = 'invitation-site-v1'

/** Semantic card page kinds — the content sequence a card suite declares. */
export const CARD_PAGE_KINDS = [
  'cover',
  'hosts',
  'celebration',
  'venue',
  'message',
  'details',
  'agenda',
  'blessing',
  'gallery',
] as const
export type CardPageKind = (typeof CARD_PAGE_KINDS)[number]

export const CARD_PAGE_LABELS: Record<CardPageKind, string> = {
  cover: 'Cover',
  hosts: 'Hosts',
  celebration: 'Celebration',
  venue: 'Venue',
  message: 'Message',
  details: 'Details',
  agenda: 'Agenda',
  blessing: 'Blessing',
  gallery: 'Gallery',
}

export interface LayoutManifestEntry {
  key: string
  product: 'digital-card' | 'animated' | 'website'
  /** Human description of the composition, for docs and tests. */
  composition: string
}

/** Every registered layout. Renderers must exist for each non-fallback key. */
export const LAYOUT_MANIFEST: readonly LayoutManifestEntry[] = [
  // Digital card suites
  { key: 'card-palace-arch', product: 'digital-card', composition: 'Royal palace: arch-clipped artwork, gold double frame, centred ceremonial text' },
  { key: 'card-silk-border', product: 'digital-card', composition: 'South Indian silk: kanjeevaram border bands, gopuram marker, centred traditional text' },
  { key: 'card-editorial-minimal', product: 'digital-card', composition: 'Minimal luxury: ivory ground, left-aligned editorial type, hairline rules, small artwork' },
  { key: 'card-doorway-blessing', product: 'digital-card', composition: 'Housewarming: toran swag edge, doorway arch, warm blessing composition' },
  { key: 'card-noir-grid', product: 'digital-card', composition: 'Modern corporate: matte black, strict grid, gold rules, laurel monogram, uppercase tracking' },
  { key: 'card-suite-v1', product: 'digital-card', composition: 'Generic fallback: full-bleed artwork with centred overlay text' },
  // Animated scene sequences
  { key: 'anim-marigold-bloom', product: 'animated', composition: 'Festive mehndi: marigold garland dots, warm bokeh, low-centred text' },
  { key: 'anim-palace-reveal', product: 'animated', composition: 'Royal reveal: palace arch frame, slow ceremonial text placement' },
  { key: 'anim-deco-fan', product: 'animated', composition: 'Art deco: gold fan sunburst, double rules, monogram initials' },
  { key: 'anim-skyward-balloons', product: 'animated', composition: 'Whimsical birthday: pastel balloon blobs, airy upper text block' },
  { key: 'anim-diya-doorway', product: 'animated', composition: 'Housewarming: diya glow vignette, doorway arch, blessing text' },
  { key: 'scene-sequence-v1', product: 'animated', composition: 'Generic fallback: centred overlay text over Ken Burns artwork' },
  // Invitation websites
  { key: 'site-palace-journal', product: 'website', composition: 'Royal journal: centred serif, gold rules, arch media headers, ornamental section cards' },
  { key: 'site-silk-muhurtham', product: 'website', composition: 'South Indian silk: border strips, muhurtham countdown block, bilingual-feel hierarchy' },
  { key: 'site-garden-editorial', product: 'website', composition: 'Minimal editorial: airy whitespace, left-aligned type, olive hairlines' },
  { key: 'site-festive-lineup', product: 'website', composition: 'Festive sangeet: bold colour blocks, lineup rows, dress-code chips' },
  { key: 'site-deco-soiree', product: 'website', composition: 'Art deco soiree: navy sections, gold fan dividers, countdown block' },
  { key: 'invitation-site-v1', product: 'website', composition: 'Generic fallback: hero plus uniform section cards' },
]

const manifestKeys = new Map(LAYOUT_MANIFEST.map((entry) => [`${entry.product}:${entry.key}`, entry]))

export function layoutManifestEntry(product: LayoutManifestEntry['product'], key: string): LayoutManifestEntry | undefined {
  return manifestKeys.get(`${product}:${key}`)
}

export function isCardLayoutKey(key: string): key is CardLayoutKey {
  return (CARD_LAYOUT_KEYS as readonly string[]).includes(key)
}
export function isAnimatedLayoutKey(key: string): key is AnimatedLayoutKey {
  return (ANIMATED_LAYOUT_KEYS as readonly string[]).includes(key)
}
export function isWebsiteLayoutKey(key: string): key is WebsiteLayoutKey {
  return (WEBSITE_LAYOUT_KEYS as readonly string[]).includes(key)
}
