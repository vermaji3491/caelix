import { z } from 'zod'
import type { InvitationContent, InvitationDesign, InvitationProject } from './model'
import { invitationProjectSchema } from './schemas.ts'
import type { TemplateDefinition } from '@/lib/templates/model'

export const DRAFT_SCHEMA_VERSION = 1

export const draftRecordSchema = z.strictObject({
  schemaVersion: z.literal(DRAFT_SCHEMA_VERSION),
  id: z.string().min(1),
  name: z.string().min(1).max(120).optional(),
  templateId: z.string().min(1),
  templateSlug: z.string().min(1),
  templateName: z.string().min(1),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  project: invitationProjectSchema,
})

export type DraftRecord = z.infer<typeof draftRecordSchema>

/**
 * Persistence seam. The localStorage implementation lives in draft-store.ts;
 * a future Supabase-backed repository can implement the same synchronous-free
 * surface (methods may become async behind this interface when needed).
 */
export interface DraftRepository {
  list(): DraftRecord[]
  get(id: string): DraftRecord | undefined
  put(record: DraftRecord): void
  remove(id: string): void
}

export type DraftStorageErrorCode = 'unavailable' | 'quota' | 'invalid-record' | 'corrupt'

export class DraftStorageError extends Error {
  readonly code: DraftStorageErrorCode

  constructor(code: DraftStorageErrorCode, message: string) {
    super(message)
    this.name = 'DraftStorageError'
    this.code = code
  }
}

export function parseDraftRecord(input: unknown): DraftRecord | undefined {
  const parsed = draftRecordSchema.safeParse(input)
  return parsed.success ? parsed.data : undefined
}

/** Stable fingerprint of the editable project state, used to skip redundant writes. */
export function draftSnapshot(templateId: string, content: InvitationContent, design: InvitationDesign): string {
  return JSON.stringify({ t: templateId, c: content, d: design })
}

export function createDraftRecord(
  project: InvitationProject,
  template: Pick<TemplateDefinition, 'id' | 'slug' | 'name'>,
  existing?: Pick<DraftRecord, 'id' | 'name' | 'createdAt'>,
  now = new Date().toISOString(),
): DraftRecord {
  return {
    schemaVersion: DRAFT_SCHEMA_VERSION,
    id: existing?.id ?? project.id,
    ...(existing?.name ? { name: existing.name } : {}),
    templateId: template.id,
    templateSlug: template.slug,
    templateName: template.name,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    project,
  }
}

export function draftDisplayName(record: DraftRecord): string {
  if (record.name) return record.name
  const names = record.project.content.hosts
    .map((host) => Object.values(host.names)[0])
    .filter((value): value is string => Boolean(value))
  return names.length ? names.join(' & ') : 'Untitled invitation'
}

/**
 * The only checkout URL the editor may produce: a stable draft id. Invitation
 * content is never placed in a URL — it lives in browser storage only.
 */
export function checkoutDraftHref(templateSlug: string, draftId: string): string {
  return `/checkout?template=${encodeURIComponent(templateSlug)}&draft=${encodeURIComponent(draftId)}`
}

/** Returns the stored record only if the id resolves to a valid persisted draft. */
export function persistedDraft(repository: DraftRepository, id: string | null): DraftRecord | undefined {
  if (!id) return undefined
  const record = repository.get(id)
  return record?.id === id ? record : undefined
}

export type CheckoutDraftResult = { ok: true; href: string } | { ok: false }

/**
 * Flush-and-verify step before checkout navigation. `save` must persist the
 * current editor state and return the draft id (or null on failure). The draft
 * is only considered saved once it can be read back from the repository.
 */
export function resolveCheckoutDraft(
  repository: DraftRepository,
  save: () => string | null,
): CheckoutDraftResult {
  const id = save()
  const record = persistedDraft(repository, id)
  if (!record) return { ok: false }
  return { ok: true, href: checkoutDraftHref(record.templateSlug, record.id) }
}
