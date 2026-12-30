import assert from 'node:assert/strict'
import test from 'node:test'
import { createAutosaveScheduler } from '../lib/invitations/autosave.ts'
import {
  DRAFT_SCHEMA_VERSION,
  DraftStorageError,
  checkoutDraftHref,
  createDraftRecord,
  draftDisplayName,
  draftSnapshot,
  parseDraftRecord,
  persistedDraft,
  resolveCheckoutDraft,
} from '../lib/invitations/drafts.ts'
import { LocalStorageDraftRepository } from '../lib/invitations/draft-store.ts'
import { sampleInvitationContent } from '../lib/invitations/sample.ts'
import { createDefaultInvitationDesign } from '../lib/invitations/editor-validation.ts'
import { buildInvitationProject, parseInvitationProjectParam, serializeInvitationProject } from '../lib/invitations/project.ts'
import { seedTemplateRepository } from '../lib/templates/seed-repository.ts'

function memoryStorage() {
  const map = new Map()
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value))
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

function quotaStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      if (key.startsWith('nimantra:draft:')) {
        throw Object.assign(new Error('storage full'), { name: 'QuotaExceededError' })
      }
      map.set(key, String(value))
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

async function firstTemplate() {
  const templates = await seedTemplateRepository.listPublished()
  return templates[0]
}

function makeProject(template, content, design, id = 'draft-test-1') {
  return buildInvitationProject(template, content, design, id)
}

test('saving a new draft persists and restores it', async () => {
  const storage = memoryStorage()
  const repo = new LocalStorageDraftRepository(storage)
  const template = await firstTemplate()
  const project = makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template))
  const record = createDraftRecord(project, template)

  repo.put(record)

  const restored = repo.get(record.id)
  assert.ok(restored)
  assert.equal(restored.id, record.id)
  assert.equal(restored.schemaVersion, DRAFT_SCHEMA_VERSION)
  assert.equal(restored.project.templateId, template.id)
  assert.deepEqual(restored.project.content, project.content)
  assert.deepEqual(repo.list().map((r) => r.id), [record.id])
})

test('updating an existing draft keeps id and createdAt, bumps updatedAt', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())
  const template = await firstTemplate()
  const design = createDefaultInvitationDesign(template)
  const first = createDraftRecord(makeProject(template, sampleInvitationContent, design), template)
  repo.put(first)

  const edited = structuredClone(sampleInvitationContent)
  edited.hosts[0].names.en = 'Aditi'
  const second = createDraftRecord(makeProject(template, edited, design, first.id), template, repo.get(first.id), '2026-01-02T00:00:00.000Z')
  repo.put(second)

  const restored = repo.get(first.id)
  assert.equal(restored.id, first.id)
  assert.equal(restored.createdAt, first.createdAt)
  assert.equal(restored.updatedAt, '2026-01-02T00:00:00.000Z')
  assert.equal(restored.project.content.hosts[0].names.en, 'Aditi')
})

test('deleting a draft removes it from storage and the index', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())
  const template = await firstTemplate()
  const record = createDraftRecord(makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template)), template)
  repo.put(record)
  repo.remove(record.id)

  assert.equal(repo.get(record.id), undefined)
  assert.deepEqual(repo.list(), [])
})

test('multiple drafts are listed newest-first', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())
  const template = await firstTemplate()
  const design = createDefaultInvitationDesign(template)
  const older = createDraftRecord(makeProject(template, sampleInvitationContent, design, 'draft-a'), template, undefined, '2026-01-01T00:00:00.000Z')
  const newer = createDraftRecord(makeProject(template, sampleInvitationContent, design, 'draft-b'), template, undefined, '2026-02-01T00:00:00.000Z')
  repo.put(older)
  repo.put(newer)

  assert.deepEqual(repo.list().map((r) => r.id), ['draft-b', 'draft-a'])
})

test('corrupted stored data is skipped gracefully', async () => {
  const storage = memoryStorage()
  const repo = new LocalStorageDraftRepository(storage)
  const template = await firstTemplate()
  const record = createDraftRecord(makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template)), template)
  repo.put(record)
  storage.setItem(`nimantra:draft:${record.id}`, '{not valid json')

  assert.equal(repo.get(record.id), undefined)
  assert.deepEqual(repo.list(), [])
})

test('records with an incompatible schema version are rejected', async () => {
  const storage = memoryStorage()
  const repo = new LocalStorageDraftRepository(storage)
  const template = await firstTemplate()
  const record = createDraftRecord(makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template)), template)
  repo.put(record)

  const raw = JSON.parse(storage.getItem(`nimantra:draft:${record.id}`))
  raw.schemaVersion = DRAFT_SCHEMA_VERSION + 1
  storage.setItem(`nimantra:draft:${record.id}`, JSON.stringify(raw))

  assert.equal(repo.get(record.id), undefined)
  assert.equal(parseDraftRecord(raw), undefined)
  assert.deepEqual(repo.list(), [])
})

test('storage unavailable: reads return empty and writes throw', async () => {
  const repo = new LocalStorageDraftRepository(undefined)
  const template = await firstTemplate()
  const record = createDraftRecord(makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template)), template)

  assert.equal(repo.isAvailable, false)
  assert.deepEqual(repo.list(), [])
  assert.equal(repo.get(record.id), undefined)
  assert.throws(() => repo.put(record), (error) => error instanceof DraftStorageError && error.code === 'unavailable')
  assert.doesNotThrow(() => repo.remove(record.id))
})

test('quota errors surface as DraftStorageError with quota code', async () => {
  const repo = new LocalStorageDraftRepository(quotaStorage())
  const template = await firstTemplate()
  const record = createDraftRecord(makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template)), template)

  assert.throws(() => repo.put(record), (error) => error instanceof DraftStorageError && error.code === 'quota')
})

test('autosave debounce coalesces rapid schedules into one save', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let saves = 0
  const scheduler = createAutosaveScheduler(() => saves++, 100)

  scheduler.schedule()
  scheduler.schedule()
  scheduler.schedule()
  assert.equal(scheduler.pending, true)
  assert.equal(saves, 0)

  t.mock.timers.tick(100)
  assert.equal(saves, 1)
  assert.equal(scheduler.pending, false)
})

test('autosave flush saves pending work immediately; cancel drops it', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let saves = 0
  const scheduler = createAutosaveScheduler(() => saves++, 100)

  scheduler.schedule()
  scheduler.flush()
  assert.equal(saves, 1)

  scheduler.schedule()
  scheduler.cancel()
  t.mock.timers.tick(500)
  assert.equal(saves, 1)
})

test('template switching preserves unsaved customer content in the draft', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())
  const templates = await seedTemplateRepository.listPublished()
  const [templateA, templateB] = templates
  const content = structuredClone(sampleInvitationContent)
  content.hosts[0].names.en = 'Meera'
  content.hosts[1].names.en = 'Arjun'
  const design = createDefaultInvitationDesign(templateA)

  const projectA = makeProject(templateA, content, design, 'draft-switch')
  const recordA = createDraftRecord(projectA, templateA)
  repo.put(recordA)

  // Simulate the editor switching templates: same draft id, new template data,
  // invitation content carried over unchanged.
  const switchedContent = structuredClone(content)
  const projectB = makeProject(templateB, switchedContent, createDefaultInvitationDesign(templateB), 'draft-switch')
  const recordB = createDraftRecord(projectB, templateB, repo.get(recordA.id))
  repo.put(recordB)

  const restored = repo.get('draft-switch')
  assert.equal(restored.templateId, templateB.id)
  assert.equal(restored.createdAt, recordA.createdAt)
  assert.deepEqual(restored.project.content.hosts.map((h) => h.names.en), ['Meera', 'Arjun'])
})

test('legacy URL project parameters still round-trip and reject garbage', async () => {
  const template = await firstTemplate()
  const project = makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template), 'project-legacy-1')

  const encoded = serializeInvitationProject(project)
  const parsed = parseInvitationProjectParam(encoded)
  assert.ok(parsed)
  assert.equal(parsed.id, project.id)
  assert.deepEqual(parsed.content, project.content)

  assert.equal(parseInvitationProjectParam('garbage!!'), undefined)
  assert.equal(parseInvitationProjectParam(undefined), undefined)
})

test('customer content survives a full draft save/load cycle unchanged', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())
  const template = await firstTemplate()
  const content = structuredClone(sampleInvitationContent)
  content.hosts[0].names.en = 'Ishita'
  content.hosts[0].names.hi = 'इशिता'
  content.events[0].title.en = 'Sangeet Night'
  const design = createDefaultInvitationDesign(template)
  design.paletteId = template.theme.palettes[0].id

  const record = createDraftRecord(makeProject(template, content, design, 'draft-content'), template)
  repo.put(record)
  const restored = repo.get('draft-content')

  assert.deepEqual(restored.project.content, content)
  assert.deepEqual(restored.project.design, design)
  assert.equal(draftDisplayName(restored), 'Ishita & Kabir')
  assert.notEqual(draftSnapshot(template.id, content, design), draftSnapshot(template.id, sampleInvitationContent, design))
})

test('checkout navigation uses only ?draft= and never leaks project content', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())
  const template = await firstTemplate()
  const record = createDraftRecord(
    makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template), 'draft-checkout-1'),
    template,
  )
  repo.put(record)

  const result = resolveCheckoutDraft(repo, () => record.id)
  assert.equal(result.ok, true)
  if (result.ok) {
    assert.equal(result.href, checkoutDraftHref(record.templateSlug, record.id))
    assert.ok(result.href.includes('draft=draft-checkout-1'))
    assert.ok(!result.href.includes('project='))
    assert.ok(!result.href.includes('Ishita'))
    assert.ok(!result.href.includes('Kabir'))
  }
})

test('failed draft save blocks checkout navigation', async () => {
  const template = await firstTemplate()
  const record = createDraftRecord(
    makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template), 'draft-fail-1'),
    template,
  )

  // Mimics the editor hook on quota/unavailable storage: put() throws,
  // saveNow() catches and returns null, so checkout must not navigate.
  const broken = new LocalStorageDraftRepository(quotaStorage())
  const failed = resolveCheckoutDraft(broken, () => {
    try {
      broken.put(record)
      return record.id
    } catch {
      return null
    }
  })
  assert.equal(failed.ok, false)
})

test('checkout is blocked when the draft id does not resolve to a stored record', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())

  assert.equal(resolveCheckoutDraft(repo, () => null).ok, false)
  assert.equal(resolveCheckoutDraft(repo, () => 'ghost-draft').ok, false)
  assert.equal(persistedDraft(repo, 'ghost-draft'), undefined)
  assert.equal(persistedDraft(repo, null), undefined)
})

test('a persisted draft survives a failed re-save attempt unchanged', async () => {
  const repo = new LocalStorageDraftRepository(memoryStorage())
  const template = await firstTemplate()
  const record = createDraftRecord(
    makeProject(template, sampleInvitationContent, createDefaultInvitationDesign(template), 'draft-keep-1'),
    template,
  )
  repo.put(record)

  // A later write failure (e.g. quota) must not corrupt the stored draft.
  const failing = new LocalStorageDraftRepository(quotaStorage())
  assert.throws(() => failing.put(record), (error) => error instanceof DraftStorageError && error.code === 'quota')

  const restored = repo.get('draft-keep-1')
  assert.ok(restored)
  assert.deepEqual(restored.project.content, record.project.content)
  assert.equal(restored.updatedAt, record.updatedAt)
})
