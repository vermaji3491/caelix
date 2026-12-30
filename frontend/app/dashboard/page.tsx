import Link from 'next/link'
import { ArrowRight, Bell, Download, Upload } from 'lucide-react'
import { PageTitle, Panel, StatCard, StatusBadge } from '@/components/app-shell/app-shell'
import { InvitationCard } from '@/components/dashboard/invitation-card'
import { getTemplate } from '@/lib/catalog'
import { demoEvents, demoGuests, demoInvitations, demoUser } from '@/lib/data/account'
import { formatDate, formatNumber } from '@/lib/format'

export default async function DashboardPage() {
  const primary = demoInvitations[0]
  const templates = await Promise.all(demoInvitations.map((i) => getTemplate(i.templateSlug)))
  const today = new Date('2026-12-29')
  const days = Math.ceil((new Date(primary.eventDate).getTime() - today.getTime()) / 86_400_000)
  const totalGuests = demoGuests.reduce((s, g) => s + g.partySize, 0)

  return (
    <>
      <PageTitle
        title={`Namaste, ${demoUser.name.split(' ')[0]}`}
        description="Sample dashboard data only. Guest imports, exports and RSVP reminders are unavailable in this prototype."
      />

      <div className="mb-8 flex flex-col justify-between gap-6 rounded-3xl bg-primary p-7 text-primary-foreground md:flex-row md:items-center">
        <div className="flex flex-col gap-1">
          <p className="text-xs tracking-[0.2em] uppercase opacity-70">Countdown</p>
          <p className="font-serif text-5xl">{days} days to go</p>
          <p className="text-sm opacity-80">{primary.title} · {formatDate(primary.eventDate, 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/i/ishita-kabir" className="flex h-10 items-center gap-2 rounded-full bg-background px-5 text-sm text-foreground">
            View website <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <button type="button" disabled aria-label="Send RSVP reminder (unavailable in this prototype)" className="flex h-10 items-center gap-2 rounded-full border border-primary-foreground/30 px-5 text-sm disabled:cursor-not-allowed disabled:opacity-50">
            <Bell className="size-4" aria-hidden="true" /> Send RSVP reminder
          </button>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Guests invited" value={formatNumber(primary.guests)} note="Across 5 events" />
        <StatCard label="Attending" value={formatNumber(primary.rsvpYes)} note={`${primary.rsvpNo} declined`} />
        <StatCard label="Awaiting reply" value={formatNumber(primary.rsvpPending)} note="Reminder suggested" />
        <StatCard label="Website views" value={formatNumber(primary.views)} note="Since publishing" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-medium">Your invitations</h2>
            <Link href="/dashboard/invitations" className="text-sm text-primary underline-offset-4 hover:underline">See all</Link>
          </div>
          {demoInvitations.map((inv, i) => (
            <InvitationCard key={inv.id} inv={inv} template={templates[i]} />
          ))}
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Events" action={<span className="text-xs text-muted-foreground">IST</span>}>
            <ul className="divide-y">
              {demoEvents.map((e) => (
                <li key={e.name} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div>
                    <p className="font-medium">{e.name}</p>
                    <p className="text-xs text-muted-foreground">{e.venue}</p>
                  </div>
                  <p className="text-right text-sm whitespace-nowrap">{formatDate(e.date, 'en-IN', { day: 'numeric', month: 'short' })}</p>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Latest RSVPs" action={<Link href="/dashboard/guests" className="text-xs text-primary">All guests</Link>}>
            <ul className="divide-y">
              {demoGuests.slice(0, 5).map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm">{g.name}</p>
                    <p className="text-xs text-muted-foreground">{g.events.join(', ')}</p>
                  </div>
                  <StatusBadge status={g.status} />
                </li>
              ))}
            </ul>
            <p className="border-t px-5 py-3 text-xs text-muted-foreground">{totalGuests} people across the sample guest list</p>
          </Panel>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" disabled aria-label="Import guests from CSV (unavailable in this prototype)" className="flex flex-col items-start gap-2 rounded-2xl border bg-card p-4 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50">
              <Upload className="size-5 text-gold" aria-hidden="true" /> Import guests (CSV)
            </button>
            <button type="button" disabled aria-label="Export RSVPs (unavailable in this prototype)" className="flex flex-col items-start gap-2 rounded-2xl border bg-card p-4 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50">
              <Download className="size-5 text-gold" aria-hidden="true" /> Export RSVPs
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
