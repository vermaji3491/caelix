'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createAutosaveScheduler } from '@/lib/invitations/autosave'
import { buildInvitationProject } from '@/lib/invitations/project'
import { createDraftRecord, draftSnapshot, type DraftRepository } from '@/lib/invitations/drafts'
import type { InvitationContent, InvitationDesign } from '@/lib/invitations/model'
import type { TemplateDefinition } from '@/lib/templates/model'

export type DraftSaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

const AUTOSAVE_DELAY_MS = 800

export interface ExistingDraftRef {
  id: string
  createdAt?: string
  name?: string
}

interface UseInvitationDraftOptions {
  repository: DraftRepository
  template: TemplateDefinition
  content: InvitationContent
  design: InvitationDesign
  /** Draft being continued, if the editor was opened from a saved draft. */
  existing?: ExistingDraftRef
  /**
   * Snapshot of state already persisted in the draft store. Pass null when the
   * project must be written immediately (e.g. a legacy URL import).
   */
  persistedSnapshot: string | null
  /** Gate autosave until the editor has finished hydrating/restoring. */
  enabled: boolean
  onDraftId?: (id: string) => void
}

export function useInvitationDraft({
  repository,
  template,
  content,
  design,
  existing,
  persistedSnapshot,
  enabled,
  onDraftId,
}: UseInvitationDraftOptions) {
  const [status, setStatus] = useState<DraftSaveStatus>('idle')
  // draftId is only exposed (and written to the URL) once the record is known
  // to exist in storage — a legacy import gets its id on first successful save.
  const [draftId, setDraftId] = useState<string | null>(persistedSnapshot !== null ? existing?.id ?? null : null)
  const latest = useRef({ template, content, design })
  const idRef = useRef<string | null>(existing?.id ?? null)
  const savedSnapshotRef = useRef<string | null>(persistedSnapshot)
  const onDraftIdRef = useRef(onDraftId)

  useEffect(() => {
    latest.current = { template, content, design }
  })

  useEffect(() => {
    onDraftIdRef.current = onDraftId
  }, [onDraftId])

  // The caller may resolve the persisted baseline after mount (e.g. draft
  // restoration). Keep the ref in sync so restored state is not re-saved.
  useEffect(() => {
    savedSnapshotRef.current = persistedSnapshot
  }, [persistedSnapshot])

  const persist = useCallback((): string | null => {
    const { template: tpl, content: nextContent, design: nextDesign } = latest.current
    setStatus('saving')
    try {
      const id = idRef.current ?? `draft-${crypto.randomUUID()}`
      const project = buildInvitationProject(tpl, nextContent, nextDesign, id)
      const prior = idRef.current ? repository.get(idRef.current) : undefined
      const record = createDraftRecord(project, tpl, prior)
      repository.put(record)
      idRef.current = record.id
      savedSnapshotRef.current = draftSnapshot(tpl.id, nextContent, nextDesign)
      setDraftId(record.id)
      setStatus('saved')
      onDraftIdRef.current?.(record.id)
      return record.id
    } catch {
      setStatus('error')
      return null
    }
  }, [repository])

  const schedulerRef = useRef<ReturnType<typeof createAutosaveScheduler> | null>(null)

  useEffect(() => {
    const scheduler = createAutosaveScheduler(() => persist(), AUTOSAVE_DELAY_MS)
    schedulerRef.current = scheduler
    return () => {
      scheduler.cancel()
      schedulerRef.current = null
    }
  }, [persist])

  useEffect(() => {
    const scheduler = schedulerRef.current
    if (!enabled || !scheduler) return
    const snapshot = draftSnapshot(template.id, content, design)
    if (savedSnapshotRef.current === snapshot) {
      if (scheduler.pending) {
        scheduler.cancel()
        queueMicrotask(() => setStatus('saved'))
      }
      return
    }
    setStatus('dirty')
    scheduler.schedule()
  }, [enabled, template.id, content, design])

  useEffect(() => {
    const flushOnHide = () => {
      schedulerRef.current?.flush()
    }
    window.addEventListener('beforeunload', flushOnHide)
    return () => window.removeEventListener('beforeunload', flushOnHide)
  }, [])

  const saveNow = useCallback((): string | null => {
    schedulerRef.current?.cancel()
    return persist()
  }, [persist])

  const flush = useCallback(() => {
    schedulerRef.current?.flush()
  }, [])

  return { status, draftId, saveNow, flush }
}
