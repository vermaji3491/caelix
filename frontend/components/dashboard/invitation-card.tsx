import Image from 'next/image'
import Link from 'next/link'
import { Eye, PenLine, Share2 } from 'lucide-react'
import { StatusBadge } from '@/components/app-shell/app-shell'
import { formatDate, formatNumber, productLabel } from '@/lib/format'
import type { CustomerInvitation, Template } from '@/lib/types'

export function InvitationCard({ inv, template }: { inv: CustomerInvitation; template?: Template }) {
  const responded = inv.rsvpYes + inv.rsvpNo
  const pct = inv.guests ? Math.round((responded / inv.guests) * 100) : 0
  return (
    <article className="flex flex-col gap-5 rounded-2xl border bg-card p-4 shadow-soft sm:flex-row">
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:aspect-[4/5] sm:w-32">
        {template && <Image src={template.image} alt="" fill sizes="128px" className="object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs text-muted-foreground">{productLabel[inv.product]} · {template?.name}</p>
            <h3 className="font-serif text-2xl leading-tight">{inv.title}</h3>
          </div>
          <StatusBadge status={inv.status} />
        </div>
        <dl className="grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Event</dt>
            <dd>{formatDate(inv.eventDate)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Views</dt>
            <dd>{formatNumber(inv.views)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Edited</dt>
            <dd>{formatDate(inv.updatedAt, 'en-IN', { day: 'numeric', month: 'short' })}</dd>
          </div>
        </dl>
        {inv.product === 'website' && inv.guests > 0 && (
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{responded} of {inv.guests} responded</span>
              <span>{pct}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="RSVP response rate">
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
        <div className="mt-auto flex flex-wrap gap-2">
          <Link href={`/editor/${inv.templateSlug}`} className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm text-primary-foreground">
            <PenLine className="size-4" aria-hidden="true" /> Edit
          </Link>
          {inv.publicSlug && (
            <Link href={`/i/${inv.publicSlug}`} className="flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm">
              <Eye className="size-4" aria-hidden="true" /> View live
            </Link>
          )}
          <button type="button" disabled aria-label={`Share ${inv.title} (unavailable in this prototype)`} className="flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm disabled:cursor-not-allowed disabled:opacity-50">
            <Share2 className="size-4" aria-hidden="true" /> Share
          </button>
        </div>
      </div>
    </article>
  )
}
