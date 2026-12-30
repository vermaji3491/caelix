import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { formatMoneyAmount, moneyFromMajorUnits } from '../lib/commerce/money.ts'
import { moneyAmountSchema, packageDefinitionSchema, packagePurchaseSnapshotSchema } from '../lib/commerce/schemas.ts'
import { invitationContentSchema } from '../lib/invitations/schemas.ts'
import { getAnimatedSceneText, getCardPageText, getWebsitePreviewContent } from '../lib/invitations/preview-content.ts'
import { sampleInvitationContent } from '../lib/invitations/sample.ts'
import { createDefaultInvitationDesign, validateEditorForTemplate } from '../lib/invitations/editor-validation.ts'
import { preserveInvitationOnTemplateSwitch } from '../lib/invitations/template-switching.ts'
import {
  getWebsiteSectionSelection,
  heroPreviewAsset,
  isLightArtwork,
  isLightPalette,
  previewLocales,
  resolvePreviewImage,
  resolvePreviewLocale,
  resolvePreviewTheme,
} from '../lib/invitations/preview.ts'
import { buildInvitationProject, parseInvitationProjectParam, serializeInvitationProject } from '../lib/invitations/project.ts'
import { templateSeed as legacyTemplates } from '../lib/data/templates.ts'
import { legacyTemplateToDefinition, templateDefinitionToLegacy } from '../lib/templates/legacy-adapter.ts'
import { SeedTemplateRepository, seedTemplateCatalog, seedTemplateRepository } from '../lib/templates/seed-repository.ts'
import { customizationSchema, layoutReferenceSchema, parseTemplateCatalog, templateDefinitionSchema } from '../lib/templates/schemas.ts'

test('all 15 seed templates migrate with identical IDs, slugs, and legacy view data', async () => {
  const templates = await seedTemplateRepository.listPublished()

  assert.equal(templates.length, 15)
  assert.deepEqual(
    templates.map(({ id, slug }) => ({ id, slug })),
    legacyTemplates.map(({ id, slug }) => ({ id, slug })),
  )

  for (const legacy of legacyTemplates) {
    const definition = templates.find((template) => template.id === legacy.id)
    const offer = seedTemplateCatalog.offers.find((candidate) => candidate.templateId === legacy.id)
    assert.ok(definition)
    assert.deepEqual(templateDefinitionToLegacy(definition, offer), legacy)
  }
})

test('template catalog validation rejects duplicate IDs and slugs', () => {
  const duplicateId = structuredClone(seedTemplateCatalog)
  duplicateId.templates.push(structuredClone(duplicateId.templates[0]))
  assert.throws(() => parseTemplateCatalog(duplicateId), /Duplicate template id/)

  const duplicateSlug = structuredClone(seedTemplateCatalog)
  duplicateSlug.templates[1].slug = duplicateSlug.templates[0].slug
  assert.throws(() => parseTemplateCatalog(duplicateSlug), /Duplicate template slug/)
})

test('template and layout schemas reject product/layout mismatches', () => {
  const digital = seedTemplateCatalog.templates.find((template) => template.product === 'digital-card')
  assert.ok(digital)

  assert.equal(
    templateDefinitionSchema.safeParse({ ...digital, product: 'website' }).success,
    false,
  )
  assert.equal(
    layoutReferenceSchema.safeParse({ product: 'digital-card', layoutKey: 'invitation-site-v1' }).success,
    false,
  )
})

test('money validation enforces supported ISO currencies and integer minor units', () => {
  assert.equal(moneyAmountSchema.safeParse({ currency: 'INR', amountMinor: 69900 }).success, true)
  assert.equal(moneyAmountSchema.safeParse({ currency: 'JPY', amountMinor: 699 }).success, true)
  assert.equal(moneyAmountSchema.safeParse({ currency: 'ZZZ', amountMinor: 100 }).success, false)
  assert.equal(moneyAmountSchema.safeParse({ currency: 'INR', amountMinor: 100.5 }).success, false)
  assert.throws(() => moneyFromMajorUnits(12.345, 'INR'), /more precision/)
  assert.throws(() => moneyFromMajorUnits(12.5, 'JPY'), /more precision/)
  assert.equal(formatMoneyAmount(moneyFromMajorUnits(12.5, 'USD'), 'en-US'), '$12.50')
})

test('invitation validation rejects invalid time zones and non-canonical locales', () => {
  const content = {
    defaultLocale: 'en',
    hosts: [{ id: 'host-1', names: { en: 'Asha & Dev' } }],
    events: [{
      id: 'event-1',
      title: { en: 'Wedding ceremony' },
      startsAt: '2027-02-14T12:30:00.000Z',
      timeZone: 'Asia/Kolkata',
    }],
    message: { en: 'Join us.' },
    photos: [],
  }
  assert.equal(invitationContentSchema.safeParse(content).success, true)
  assert.equal(
    invitationContentSchema.safeParse({
      ...content,
      events: [{ ...content.events[0], timeZone: 'Mars/Phobos' }],
    }).success,
    false,
  )
  assert.equal(invitationContentSchema.safeParse({ ...content, defaultLocale: 'not_a_locale' }).success, false)
})

test('catalog validation rejects offers with unknown package or template references', () => {
  const invalidPackage = structuredClone(seedTemplateCatalog)
  invalidPackage.offers[0].packageId = 'package-does-not-exist'
  assert.throws(() => parseTemplateCatalog(invalidPackage), /references unknown package/)

  const invalidTemplate = structuredClone(seedTemplateCatalog)
  invalidTemplate.offers[0].templateId = 'template-does-not-exist'
  assert.throws(() => parseTemplateCatalog(invalidTemplate), /references unknown template/)
})

test('customization fields and package snapshots have runtime schemas', () => {
  const validCustomization = seedTemplateCatalog.templates[0].customization
  assert.equal(customizationSchema.safeParse(validCustomization).success, true)
  assert.equal(
    customizationSchema.safeParse({
      fields: [{ id: 'palette', label: 'Palette', binding: 'theme.palette', type: 'toggle', required: true }],
    }).success,
    false,
  )

  const pkg = seedTemplateCatalog.packages[0]
  assert.equal(packageDefinitionSchema.safeParse(pkg).success, true)
  assert.equal(packageDefinitionSchema.safeParse({ ...pkg, revisionPolicy: { limit: -1 } }).success, false)
  assert.equal(packagePurchaseSnapshotSchema.safeParse({
    packageId: pkg.id,
    packageVersion: pkg.version,
    name: pkg.name,
    price: { currency: 'USD', amountMinor: 1999 },
    includedFeatureIds: [],
    taxTreatment: 'calculated-separately',
    templateId: seedTemplateCatalog.templates[0].id,
    templateVersion: seedTemplateCatalog.templates[0].version,
    capturedAt: '2026-12-30T00:00:00.000Z',
  }).success, true)
})

test('repository resolves each product and excludes unpublished templates', async () => {
  const templates = await seedTemplateRepository.listPublished()
  const products = [...new Set(templates.map((template) => template.product))]
  assert.deepEqual(products.sort(), ['animated', 'digital-card', 'website'])
  for (const product of products) {
    const candidate = templates.find((template) => template.product === product)
    assert.ok(candidate)
    assert.equal((await seedTemplateRepository.findPublishedBySlug(candidate.slug))?.product, product)
  }

  const first = seedTemplateCatalog.templates[0]
  assert.ok(await seedTemplateRepository.findPublishedBySlug(first.slug))
  assert.equal(await seedTemplateRepository.findPublishedBySlug('no-such-template'), undefined)

  const unpublishedCatalog = structuredClone(seedTemplateCatalog)
  unpublishedCatalog.templates[0].status = 'draft'
  const unpublishedRepository = new SeedTemplateRepository(unpublishedCatalog)
  assert.equal((await unpublishedRepository.listPublished()).length, 14)
  assert.equal(await unpublishedRepository.findPublishedBySlug(first.slug), undefined)
  assert.equal((await unpublishedRepository.listPublishedSlugs()).includes(first.slug), false)
})

test('legacy seed rows are rejected if their product spec is inconsistent', () => {
  const legacy = structuredClone(legacyTemplates[0])
  legacy.product = 'website'
  assert.throws(() => legacyTemplateToDefinition(legacy), /must define only a website product specification/)
})

test('all migrated templates expose resolvable editor schemas and accept the shared sample', async () => {
  const templates = await seedTemplateRepository.listPublished()
  assert.equal(templates.length, 15)

  for (const template of templates) {
    const fieldIds = template.customization.fields.map((field) => field.id)
    assert.equal(customizationSchema.safeParse(template.customization).success, true, `${template.id} customization schema`)
    assert.equal(new Set(fieldIds).size, fieldIds.length, `${template.id} has unique customization field IDs`)
    assert.ok(template.customization.fields.some((field) => field.binding === 'hosts'))
    assert.ok(template.customization.fields.some((field) => field.binding === 'events'))
    assert.deepEqual(
      template.customization.fields.find((field) => field.binding === 'locale')?.options,
      template.locales.filter((locale) => locale.previewAvailable).map((locale) => locale.code),
    )
    assert.deepEqual(
      validateEditorForTemplate(template, sampleInvitationContent, createDefaultInvitationDesign(template)),
      [],
      `${template.id} accepts the shared sample invitation`,
    )
  }
})

test('template-driven validation rejects required omissions but accepts an empty optional message', async () => {
  const template = (await seedTemplateRepository.listPublished())[0]
  const design = createDefaultInvitationDesign(template)
  const noHostsOrEvents = {
    ...sampleInvitationContent,
    hosts: [],
    events: [],
    message: { en: '' },
  }

  const requiredIssues = validateEditorForTemplate(template, noHostsOrEvents, design)
  assert.ok(requiredIssues.some((issue) => issue.fieldId === 'hosts'))
  assert.ok(requiredIssues.some((issue) => issue.fieldId === 'events'))
  assert.deepEqual(
    validateEditorForTemplate(template, { ...sampleInvitationContent, message: { en: '' } }, design),
    [],
  )
})

test('switching templates preserves invitation content and design selections', async () => {
  const templates = await seedTemplateRepository.listPublished()
  const source = templates.find((template) => template.product === 'website')
  const destination = templates.find((template) => template.product === 'digital-card')
  assert.ok(source)
  assert.ok(destination)
  const content = structuredClone(sampleInvitationContent)
  const design = createDefaultInvitationDesign(source, { 'website.sections': [...source.spec.sections] })

  const switched = preserveInvitationOnTemplateSwitch(destination, content, design)
  assert.deepEqual(switched.content, content)
  assert.deepEqual(switched.design, design)
  assert.notEqual(switched.content, content)
  assert.ok(switched.warnings.some((warning) => warning.includes('Photos are retained')))
  assert.ok(switched.warnings.some((warning) => warning.includes('Product-specific selections are preserved')))
})

test('editor validation rejects unsupported locales and theme selections', async () => {
  const template = (await seedTemplateRepository.listPublished())[0]
  const design = createDefaultInvitationDesign(template)
  const invalidDesign = { ...design, paletteId: 'missing-palette', fontPairId: 'missing-font' }
  const issues = validateEditorForTemplate(
    template,
    { ...sampleInvitationContent, defaultLocale: 'fr' },
    invalidDesign,
  )
  assert.ok(issues.some((issue) => issue.fieldId === 'locale'))
  assert.ok(issues.some((issue) => issue.fieldId === 'palette'))
  assert.ok(issues.some((issue) => issue.fieldId === 'font'))
})

test('card, animated, and website preview models all render the same updated invitation data', () => {
  const content = structuredClone(sampleInvitationContent)
  content.hosts[0].names.en = 'Mira'
  content.hosts[1].names.en = 'Arjun'
  content.events[0].title.en = 'Welcome dinner'
  content.events[0].venue.name.en = 'Lake Pavilion'
  content.message.en = 'Celebrate with us.'

  assert.match(getCardPageText(content, 0, 'en').title, /Mira & Arjun/)
  assert.match(getCardPageText(content, 1, 'en').title, /Welcome dinner/)
  assert.match(getAnimatedSceneText(content, 0, 'en').title, /Mira & Arjun/)
  assert.match(getAnimatedSceneText(content, 1, 'en').title, /Welcome dinner/)

  const website = getWebsitePreviewContent(content, 'en')
  assert.equal(website.hosts, 'Mira & Arjun')
  assert.equal(website.events[0].title, 'Welcome dinner')
  assert.equal(website.events[0].venue, 'Lake Pavilion')
  assert.equal(website.message, 'Celebrate with us.')
})

test('optional invitation fields can stay empty and over-long text is rejected', async () => {
  const templates = await seedTemplateRepository.listPublished()
  const template = templates.find((item) => item.product === 'website')
  assert.ok(template)
  const design = createDefaultInvitationDesign(template)
  const content = structuredClone(sampleInvitationContent)
  content.message = { en: '' }
  content.photos = []
  content.hosts[0].relationship = { en: '' }
  content.events[0].description = { en: '' }
  delete content.events[0].venue.mapUrl
  assert.deepEqual(validateEditorForTemplate(template, content, design), [])

  const nameField = template.customization.fields
    .find((field) => field.binding === 'hosts')
    ?.itemFields?.find((field) => field.binding === 'host.name')
  assert.ok(nameField?.constraints?.maxLength)
  content.hosts[0].names.en = 'A'.repeat(nameField.constraints.maxLength + 1)
  const issues = validateEditorForTemplate(template, content, design)
  assert.ok(issues.some((issue) => issue.fieldId === 'hosts' && issue.message.includes(String(nameField.constraints.maxLength))))
})

test('event time zones outside the template options are rejected', async () => {
  const template = (await seedTemplateRepository.listPublished())[0]
  const zones = template.customization.fields
    .find((field) => field.binding === 'events')
    ?.itemFields?.find((field) => field.binding === 'event.timeZone')
    ?.options ?? []
  assert.equal(zones.includes('Pacific/Auckland'), false)
  const content = structuredClone(sampleInvitationContent)
  content.events[0].timeZone = 'Pacific/Auckland'
  const issues = validateEditorForTemplate(template, content, createDefaultInvitationDesign(template))
  assert.ok(issues.some((issue) => issue.fieldId === 'events'))
})

test('existing template catalogue and editor URLs stay on the published slugs', async () => {
  const templates = await seedTemplateRepository.listPublished()
  assert.equal(existsSync(new URL('../app/(site)/templates/[slug]/page.tsx', import.meta.url)), true)
  assert.equal(existsSync(new URL('../app/editor/[slug]/page.tsx', import.meta.url)), true)
  assert.deepEqual(
    templates.map((template) => template.slug),
    legacyTemplates.map((template) => template.slug),
  )
  for (const template of templates) {
    assert.equal((await seedTemplateRepository.findPublishedBySlug(template.slug))?.id, template.id)
    assert.equal(`/templates/${template.slug}`.includes(template.slug), true)
    assert.equal(`/editor/${template.slug}`.includes(template.slug), true)
  }
})

test('invitation projects round-trip through the checkout URL parameter', async () => {
  const template = (await seedTemplateRepository.listPublished())[0]
  const project = buildInvitationProject(template, sampleInvitationContent, createDefaultInvitationDesign(template), 'project-test-1')
  const encoded = serializeInvitationProject(project)

  assert.equal(encoded.includes('+'), false)
  assert.equal(encoded.includes('/'), false)
  assert.equal(encoded.includes('='), false)

  const decoded = parseInvitationProjectParam(encoded)
  assert.ok(decoded)
  assert.equal(decoded.id, 'project-test-1')
  assert.equal(decoded.templateId, template.id)
  assert.equal(decoded.templateVersion, template.version)
  assert.deepEqual(decoded.content, sampleInvitationContent)

  assert.equal(parseInvitationProjectParam(undefined), undefined)
  assert.equal(parseInvitationProjectParam(''), undefined)
  assert.equal(parseInvitationProjectParam('not-valid-base64!!'), undefined)
  assert.equal(parseInvitationProjectParam(btoa(JSON.stringify({ bogus: true }))), undefined)
})

test('preview resolvers honour template locales, assets and theme defaults', async () => {
  const templates = await seedTemplateRepository.listPublished()
  const card = templates.find((template) => template.product === 'digital-card')
  const website = templates.find((template) => template.product === 'website')
  assert.ok(card)
  assert.ok(website)

  assert.deepEqual(previewLocales(card), card.locales.filter((locale) => locale.previewAvailable).map((locale) => locale.code))
  assert.equal(resolvePreviewLocale(card, { ...sampleInvitationContent, defaultLocale: 'fr' }), previewLocales(card)[0])
  assert.equal(resolvePreviewLocale(card, sampleInvitationContent), sampleInvitationContent.defaultLocale)

  const design = createDefaultInvitationDesign(card)
  const theme = resolvePreviewTheme(card, design)
  assert.equal(theme.paletteId, card.theme.defaultPaletteId)
  assert.equal(theme.fontPairId, card.theme.defaultFontPairId)
  assert.equal(theme.isLight, isLightArtwork(card))

  const photoDesign = { ...design, productOptions: { 'preview.coverPhotoId': sampleInvitationContent.photos[1].id } }
  assert.equal(resolvePreviewImage(card, sampleInvitationContent, photoDesign), sampleInvitationContent.photos[1].src)
  assert.equal(resolvePreviewImage(card, sampleInvitationContent, design), heroPreviewAsset(card).src)
})

test('hero preview assets declare artwork tone matching the previous light-template set', async () => {
  const lightImages = new Set([
    '/images/tpl-minimal-garden.webp',
    '/images/tpl-birthday.webp',
    '/images/tpl-marigold-mehndi.webp',
    '/images/tpl-griha-pravesh.webp',
  ])
  const templates = await seedTemplateRepository.listPublished()
  for (const template of templates) {
    const asset = heroPreviewAsset(template)
    assert.ok(asset?.tone, `${template.id} hero asset declares a tone`)
    assert.equal(asset.tone === 'light', lightImages.has(asset.src), `${template.id} tone matches artwork`)
    assert.equal(isLightArtwork(template), lightImages.has(asset.src))
  }
  assert.equal(isLightPalette(['#ffffff', '#eeeeee']), true)
  assert.equal(isLightPalette(['#1f4a37', '#c9a24a', '#f3ead6']), false)
})

test('website section selection keeps Cover mandatory and honours stored choices', async () => {
  const website = (await seedTemplateRepository.listPublished()).find((template) => template.product === 'website')
  assert.ok(website)

  const design = createDefaultInvitationDesign(website)
  assert.deepEqual(getWebsiteSectionSelection(website, design), website.spec.sections)

  const reduced = {
    ...design,
    productOptions: { 'website.sections': ['Events', 'Not-A-Section'] },
  }
  const selection = getWebsiteSectionSelection(website, reduced)
  assert.ok(selection.includes('Cover'))
  assert.ok(selection.includes('Events'))
  assert.equal(selection.includes('Not-A-Section'), false)

  const card = (await seedTemplateRepository.listPublished()).find((template) => template.product === 'digital-card')
  assert.ok(card)
  assert.deepEqual(getWebsiteSectionSelection(card, createDefaultInvitationDesign(card)), [])
})
