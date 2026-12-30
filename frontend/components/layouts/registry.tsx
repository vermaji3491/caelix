import {
  FALLBACK_ANIMATED_LAYOUT,
  FALLBACK_CARD_LAYOUT,
  FALLBACK_WEBSITE_LAYOUT,
  layoutManifestEntry,
} from '@/lib/templates/layout-keys'
import { ANIMATED_SCENE_RENDERERS, type AnimatedSceneRenderProps } from './animated-layouts'
import { CARD_PAGE_RENDERERS, type CardPageRenderProps } from './card-layouts'
import { WEBSITE_SECTION_RENDERERS, type WebsiteSectionRenderProps } from './website-layouts'

const warned = new Set<string>()

function warnUnknown(product: string, key: string, fallback: string) {
  if (process.env.NODE_ENV === 'production') return
  const id = `${product}:${key}`
  if (warned.has(id)) return
  warned.add(id)
  console.warn(`[layouts] Unknown ${product} layoutKey "${key}" — falling back to "${fallback}".`)
}

/** Resolves a card page renderer. Unknown keys fall back to card-suite-v1. */
export function getCardPageRenderer(key: string): (props: CardPageRenderProps) => React.JSX.Element {
  const renderer = CARD_PAGE_RENDERERS[key]
  if (renderer) return renderer
  warnUnknown('digital-card', key, FALLBACK_CARD_LAYOUT)
  return CARD_PAGE_RENDERERS[FALLBACK_CARD_LAYOUT]
}

/** Resolves an animated scene renderer. Unknown keys fall back to scene-sequence-v1. */
export function getAnimatedSceneRenderer(key: string): (props: AnimatedSceneRenderProps) => React.JSX.Element {
  const renderer = ANIMATED_SCENE_RENDERERS[key]
  if (renderer) return renderer
  warnUnknown('animated', key, FALLBACK_ANIMATED_LAYOUT)
  return ANIMATED_SCENE_RENDERERS[FALLBACK_ANIMATED_LAYOUT]
}

/** Resolves a website section renderer. Unknown keys fall back to invitation-site-v1. */
export function getWebsiteSectionRenderer(key: string): (props: WebsiteSectionRenderProps) => React.JSX.Element {
  const renderer = WEBSITE_SECTION_RENDERERS[key]
  if (renderer) return renderer
  warnUnknown('website', key, FALLBACK_WEBSITE_LAYOUT)
  return WEBSITE_SECTION_RENDERERS[FALLBACK_WEBSITE_LAYOUT]
}

/** Dev-time manifest check: every declared key must have a registered renderer. */
export function assertLayoutRegistryComplete(): void {
  if (process.env.NODE_ENV === 'production') return
  for (const entry of [
    ...Object.keys(CARD_PAGE_RENDERERS).map((key) => ({ product: 'digital-card' as const, key })),
    ...Object.keys(ANIMATED_SCENE_RENDERERS).map((key) => ({ product: 'animated' as const, key })),
    ...Object.keys(WEBSITE_SECTION_RENDERERS).map((key) => ({ product: 'website' as const, key })),
  ]) {
    if (!layoutManifestEntry(entry.product, entry.key)) {
      console.warn(`[layouts] Renderer "${entry.key}" has no LAYOUT_MANIFEST entry.`)
    }
  }
}
