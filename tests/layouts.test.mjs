import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import {
  ANIMATED_LAYOUT_KEYS,
  CARD_LAYOUT_KEYS,
  CARD_PAGE_KINDS,
  FALLBACK_ANIMATED_LAYOUT,
  FALLBACK_CARD_LAYOUT,
  FALLBACK_WEBSITE_LAYOUT,
  WEBSITE_LAYOUT_KEYS,
  isAnimatedLayoutKey,
  isCardLayoutKey,
  isWebsiteLayoutKey,
  layoutManifestEntry,
} from '../lib/templates/layout-keys.ts'
import {
  getAnimatedSceneText,
  getCardPageModel,
  getWebsitePreviewContent,
  websiteSectionKind,
} from '../lib/invitations/preview-content.ts'
import { sampleInvitationContent } from '../lib/invitations/sample.ts'
import { createDefaultInvitationDesign } from '../lib/invitations/editor-validation.ts'
import { preserveInvitationOnTemplateSwitch } from '../lib/invitations/template-switching.ts'
import { SeedTemplateRepository } from '../lib/templates/seed-repository.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const readSource = (path) => readFileSync(join(root, path), 'utf8')

/** Extracts the keys of an exported `*_RENDERERS` record from a layouts source file. */
function rendererKeys(source, exportName) {
  const match = source.match(new RegExp(`export const ${exportName}[^\\n]*=\\s*\\{([\\s\\S]*?)\\n\\}`))
  assert.ok(match, `Could not find ${exportName} in source`)
  return [...match[1].matchAll(/'([^']+)':/g)].map((m) => m[1])
}

const EXPECTED_SLUGS = [
  'jharokha-emerald',
  'thoranam-kanchi',
  'olive-grove',
  'toran-griha-pravesh',
  'noir-laurel',
  'genda-phool-mehndi',
  'jharokha-reveal',
  'midnight-deco',
  'skyward-first-birthday',
  'kalash-blessings',
  'udaipur-palace',
  'kanchi-silk',
  'garden-vows',
  'sangeet-nights',
  'midnight-soiree',
]

test('every existing template declares a valid, manifest-registered layout', async () => {
  const templates = await new SeedTemplateRepository().listPublished()
  assert.equal(templates.length, 15)

  for (const template of templates) {
    const key = template.spec.layoutKey
    const product = template.product
    const valid =
      (product === 'digital-card' && isCardLayoutKey(key)) ||
      (product === 'animated' && isAnimatedLayoutKey(key)) ||
      (product === 'website' && isWebsiteLayoutKey(key))
    assert.ok(valid, `${template.slug} has layoutKey "${key}" outside the ${product} allowlist`)
    assert.ok(layoutManifestEntry(product, key), `${template.slug} layout "${key}" missing from LAYOUT_MANIFEST`)
    // The key must belong to the correct product family in the manifest.
    assert.equal(layoutManifestEntry(product, key)?.product, product)
  }
})

test('every allowlisted layout key resolves to a registered renderer', () => {
  const cardSrc = readSource('components/layouts/card-layouts.tsx')
  const animSrc = readSource('components/layouts/animated-layouts.tsx')
  const siteSrc = readSource('components/layouts/website-layouts.tsx')

  assert.deepEqual(rendererKeys(cardSrc, 'CARD_PAGE_RENDERERS').sort(), [...CARD_LAYOUT_KEYS].sort())
  assert.deepEqual(rendererKeys(animSrc, 'ANIMATED_SCENE_RENDERERS').sort(), [...ANIMATED_LAYOUT_KEYS].sort())
  assert.deepEqual(rendererKeys(siteSrc, 'WEBSITE_SECTION_RENDERERS').sort(), [...WEBSITE_LAYOUT_KEYS].sort())

  // Registry getters must exist and reference the safe fallbacks.
  const registry = readSource('components/layouts/registry.tsx')
  for (const fn of ['getCardPageRenderer', 'getAnimatedSceneRenderer', 'getWebsiteSectionRenderer']) {
    assert.match(registry, new RegExp(`export function ${fn}`))
  }
  assert.match(registry, /FALLBACK_CARD_LAYOUT/)
  assert.match(registry, /FALLBACK_ANIMATED_LAYOUT/)
  assert.match(registry, /FALLBACK_WEBSITE_LAYOUT/)
})

test('layout keys are product-scoped: no cross-product key is valid', () => {
  for (const key of CARD_LAYOUT_KEYS) {
    assert.equal(isCardLayoutKey(key), true)
    assert.equal(isAnimatedLayoutKey(key), false)
    assert.equal(isWebsiteLayoutKey(key), false)
  }
  for (const key of ANIMATED_LAYOUT_KEYS) {
    assert.equal(isAnimatedLayoutKey(key), true)
    assert.equal(isCardLayoutKey(key), false)
    assert.equal(isWebsiteLayoutKey(key), false)
  }
  for (const key of WEBSITE_LAYOUT_KEYS) {
    assert.equal(isWebsiteLayoutKey(key), true)
    assert.equal(isCardLayoutKey(key), false)
    assert.equal(isAnimatedLayoutKey(key), false)
  }
})

test('card page sequences match pageCount and use known page kinds', async () => {
  const templates = await new SeedTemplateRepository().listPublished()
  const cards = templates.filter((t) => t.product === 'digital-card')
  assert.equal(cards.length, 5)

  for (const card of cards) {
    assert.equal(card.spec.pages.length, card.spec.pageCount, `${card.slug} page sequence length`)
    for (const kind of card.spec.pages) {
      assert.ok(CARD_PAGE_KINDS.includes(kind), `${card.slug} uses unknown page kind "${kind}"`)
    }
    // Each card suite must produce a distinct page composition.
    assert.ok(card.spec.pages.includes('cover'), `${card.slug} must open with a cover page`)
  }
  // No two card templates share an identical page sequence + layout pair.
  const signatures = cards.map((c) => `${c.spec.layoutKey}:${c.spec.pages.join(',')}`)
  assert.equal(new Set(signatures).size, cards.length, 'card layouts must be visually distinct')
})

test('unknown layout keys are rejected by the allowlists and fallbacks are valid', () => {
  for (const bogus of ['card-does-not-exist', 'anim-nope', 'site-nope', 'card-suite-v2', '']) {
    assert.equal(isCardLayoutKey(bogus), false)
    assert.equal(isAnimatedLayoutKey(bogus), false)
    assert.equal(isWebsiteLayoutKey(bogus), false)
    assert.equal(layoutManifestEntry('digital-card', bogus), undefined)
  }
  // Fallback keys must themselves be allowlisted and manifest-registered.
  assert.ok(isCardLayoutKey(FALLBACK_CARD_LAYOUT))
  assert.ok(isAnimatedLayoutKey(FALLBACK_ANIMATED_LAYOUT))
  assert.ok(isWebsiteLayoutKey(FALLBACK_WEBSITE_LAYOUT))
  assert.ok(layoutManifestEntry('digital-card', FALLBACK_CARD_LAYOUT))
  assert.ok(layoutManifestEntry('animated', FALLBACK_ANIMATED_LAYOUT))
  assert.ok(layoutManifestEntry('website', FALLBACK_WEBSITE_LAYOUT))
})

test('missing optional invitation content does not crash preview model builders', () => {
  const sparse = {
    ...sampleInvitationContent,
    hosts: [],
    events: [],
    message: { en: '' },
    photos: [],
  }

  for (const kind of CARD_PAGE_KINDS) {
    const model = getCardPageModel(sparse, kind, 'en')
    assert.equal(typeof model.title, 'string')
    assert.ok(model.title.length > 0, `card page "${kind}" should fall back to a title`)
    assert.deepEqual(model.events, [])
    assert.deepEqual(model.hostLines, [])
  }

  for (let scene = 0; scene < 6; scene += 1) {
    const text = getAnimatedSceneText(sparse, scene, 'en')
    assert.equal(typeof text.title, 'string')
    assert.ok(text.title.length > 0)
  }

  const site = getWebsitePreviewContent(sparse, 'en')
  assert.deepEqual(site.events, [])
  assert.deepEqual(site.photos, [])
  assert.equal(typeof site.hosts, 'string')
})

test('edited invitation content flows into every preview content model', () => {
  const edited = {
    ...sampleInvitationContent,
    hosts: [{ id: 'h1', names: { en: 'Aarav & Diya' }, relationship: { en: 'The couple' } }],
    events: [
      {
        ...sampleInvitationContent.events[0],
        id: 'e1',
        title: { en: 'Sangeet Night' },
        venue: { name: { en: 'Lake Pavilion' }, address: { en: '12 Lake Road' } },
      },
    ],
    message: { en: 'Join us for an evening of music.' },
  }

  // Card pages surface host names and event details per page kind.
  const cover = getCardPageModel(edited, 'cover', 'en')
  assert.match(cover.title, /Aarav & Diya/)
  const venue = getCardPageModel(edited, 'venue', 'en')
  assert.match(venue.title, /Lake Pavilion/)
  const message = getCardPageModel(edited, 'message', 'en')
  assert.match(message.title, /Join us for an evening/)

  // Animated scenes surface host/event content.
  const sceneText = getAnimatedSceneText(edited, 0, 'en')
  assert.match(sceneText.title, /Aarav & Diya/)
  const eventScene = getAnimatedSceneText(edited, 1, 'en')
  assert.match(eventScene.title, /Sangeet Night/)

  // Website sections surface hosts, events and message.
  const site = getWebsitePreviewContent(edited, 'en')
  assert.match(site.hosts, /Aarav & Diya/)
  assert.equal(site.events[0].title, 'Sangeet Night')
  assert.equal(site.events[0].venue, 'Lake Pavilion')
  assert.match(site.message, /evening of music/)

  // Website section names normalize to the kinds each layout understands.
  assert.equal(websiteSectionKind('Muhurtham'), 'muhurtham')
  assert.equal(websiteSectionKind('Line-up'), 'lineup')
  assert.equal(websiteSectionKind('Cover'), 'cover')
  assert.equal(websiteSectionKind('Something custom'), 'other')
})

test('switching templates preserves invitation content', async () => {
  const templates = await new SeedTemplateRepository().listPublished()
  const source = templates.find((t) => t.product === 'website')
  const destination = templates.find((t) => t.product === 'digital-card')
  assert.ok(source && destination)

  const content = {
    ...sampleInvitationContent,
    hosts: [{ id: 'h1', names: { en: 'Meera & Arjun' } }],
    message: { en: 'Preserved message' },
  }
  const design = createDefaultInvitationDesign(source)
  const switched = preserveInvitationOnTemplateSwitch(destination, content, design)
  assert.deepEqual(switched.content, content)
  assert.deepEqual(switched.design, design)
})

test('template IDs and slugs remain unchanged', async () => {
  const templates = await new SeedTemplateRepository().listPublished()
  assert.deepEqual(
    templates.map((t) => t.slug).sort(),
    [...EXPECTED_SLUGS].sort(),
  )
  // IDs are stable kebab identifiers; slugs remain unique.
  assert.equal(new Set(templates.map((t) => t.id)).size, 15)
  assert.equal(new Set(templates.map((t) => t.slug)).size, 15)
})
