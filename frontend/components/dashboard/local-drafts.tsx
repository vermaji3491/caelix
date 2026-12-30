'use client'

import Link from 'next/link'
import { useMemo, useState, useSyncExternalStore } from 'react'
import { Check, PenLine, Pencil, Trash2, X } from 'lucide-react'
import { draftDisplayName, type DraftRecord } from '@/lib/invitations/drafts'
import { getDraftRepository } from '@/lib/invitations/draft-store'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const subscribe = () => () => {}

/**
 * Lists invitation drafts stored in this browser's localStorage. Prototype
 * persistence only — drafts are not synced, backed up, or tied to an account.
 */
export function LocalDrafts() {
  const repository = useMemo(() => getDraftRepository(), [])
  // Bumped after local mutations so useSyncExternalStore re-reads the list.
  const [, setVersion] = useState(0)
  const drafts = useSyncExternalStore<DraftRecord[] | 'loading'>(
    subscribe,
    () => repository.list(),
    () => 'loading',
  )
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const bump = () => setVersion((v) => v + 1)

  const rename = (record: DraftRecord) => {
    const name = renameValue.trim()
    if (!name) return
    try {
      repository.put({ ...record, name })
    } catch {
      // Storage failure leaves the draft untouched; the list simply stays stale.
    }
    setRenamingId(null)
    bump()
  }

  const remove = (id: string) => {
    try {
      repository.remove(id)
    } catch {
      // ignore — remove is best-effort on unavailable storage
    }
    setConfirmId(null)
    bump()
  }

  return (
    <section aria-labelledby="local-drafts-h" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="local-drafts-h" className="text-2xl font-medium">Drafts in this browser</h2>
        <p className="text-sm text-muted-foreground">
          Saved automatically while you edit. These drafts live only in this browser on this device —
          they are not synced to an account and are lost if site data is cleared.
        </p>
      </div>

      {drafts === 'loading' ? (
        <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground shadow-soft">Checking this browser…</p>
      ) : drafts.length === 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-dashed bg-card/60 p-6">
          <p className="font-medium">No drafts yet</p>
          <p className="text-sm text-muted-foreground">
            Open the editor and start designing — your work autosaves here as you type.
          </p>
          <div>
            <Link href="/templates" className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm text-primary-foreground">
              Browse templates
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {drafts.map((record) => (
            <li key={record.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  {renamingId === record.id ? (
                    <form
                      className="flex items-center gap-2"
                      onSubmit={(event) => {
                        event.preventDefault()
                        rename(record)
                      }}
                    >
                      <input
                        value={renameValue}
                        onChange={(event) => setRenameValue(event.target.value)}
                        maxLength={120}
                        aria-label="Draft name"
                        className="h-9 w-56 rounded-lg border bg-background px-3 text-sm"
                        autoFocus
                      />
                      <button type="submit" aria-label="Save name" className="flex size-9 items-center justify-center rounded-full border hover:border-primary">
                        <Check className="size-4" aria-hidden="true" />
                      </button>
                      <button type="button" aria-label="Cancel rename" onClick={() => setRenamingId(null)} className="flex size-9 items-center justify-center rounded-full border hover:border-primary">
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <p className="text-xs text-muted-foreground">{record.templateName}</p>
                      <h3 className="truncate font-serif text-2xl leading-tight">{draftDisplayName(record)}</h3>
                    </>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Edited {formatDate(record.updatedAt, 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
              </div>
              <div className="mt-auto flex flex-wrap gap-2">
                <Link
                  href={`/editor/${record.templateSlug}?draft=${record.id}`}
                  className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm text-primary-foreground"
                >
                  <PenLine className="size-4" aria-hidden="true" /> Open
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setRenamingId(record.id)
                    setRenameValue(draftDisplayName(record))
                  }}
                  className="flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm hover:border-primary"
                >
                  <Pencil className="size-4" aria-hidden="true" /> Rename
                </button>
                {confirmId === record.id ? (
                  <button
                    type="button"
                    onClick={() => remove(record.id)}
                    className={cn('flex h-9 items-center gap-1.5 rounded-full border border-destructive px-4 text-sm text-destructive')}
                  >
                    <Trash2 className="size-4" aria-hidden="true" /> Confirm delete
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmId(record.id)}
                    className="flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" /> Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
