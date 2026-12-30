'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { draftDisplayName, type DraftRecord } from '@/lib/invitations/drafts'
import { getDraftRepository } from '@/lib/invitations/draft-store'

const subscribe = () => () => {}

/**
 * Reads the referenced browser draft and summarises it in the order summary.
 * The draft id is the only thing in the URL — invitation content stays in
 * localStorage on this device. `getServerSnapshot` returns 'loading' so the
 * server-rendered HTML matches hydration before the client reads storage.
 */
export function DraftCheckoutNote({ draftId, templateSlug }: { draftId: string; templateSlug: string }) {
  const record = useSyncExternalStore<DraftRecord | null | 'loading'>(
    subscribe,
    () => getDraftRepository().get(draftId) ?? null,
    () => 'loading',
  )

  if (record === 'loading') {
    return <p className="text-xs text-muted-foreground">Checking your saved draft…</p>
  }
  if (!record) {
    return (
      <p className="text-xs text-amber-700">
        That draft is not stored in this browser.{' '}
        <Link href={`/editor/${templateSlug}`} className="underline underline-offset-4">Start a new invitation</Link>
      </p>
    )
  }

  const hostNames = record.project.content.hosts
    .map((host) => Object.values(host.names)[0])
    .filter(Boolean)
    .join(' & ')

  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs text-emerald-700">
        Draft included · {draftDisplayName(record)}
        {hostNames ? ` · ${hostNames}` : ''}
      </p>
      <p className="text-xs text-muted-foreground">Stored in this browser only — not synced or backed up.</p>
      <Link href={`/editor/${record.templateSlug}?draft=${record.id}`} className="text-sm text-primary underline-offset-4 hover:underline">
        Edit design
      </Link>
    </div>
  )
}
