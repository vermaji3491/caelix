'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { StatusBadge } from '@/components/app-shell/app-shell'
import type { Guest } from '@/lib/types'
import { cn } from '@/lib/utils'

const filters = ['All', 'Attending', 'Awaiting', 'Declined'] as const

export function GuestTable({ guests }: { guests: Guest[] }) {
  const [status, setStatus] = useState<(typeof filters)[number]>('All')
  const [q, setQ] = useState('')
  const rows = useMemo(
    () => guests.filter((g) => (status === 'All' || g.status === status) && g.name.toLowerCase().includes(q.toLowerCase())),
    [guests, status, q],
  )

  return (
    <div className="flex flex-col rounded-2xl border bg-card shadow-soft">
      <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="RSVP status filters" className="no-scrollbar flex gap-1 overflow-x-auto">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={status === f}
              onClick={() => setStatus(f)}
              className={cn('shrink-0 rounded-full px-3.5 py-1.5 text-sm', status === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary')}
            >
              {f} <span className="opacity-60">{f === 'All' ? guests.length : guests.filter((g) => g.status === f).length}</span>
            </button>
          ))}
        </div>
        <label className="relative">
          <span className="sr-only">Search guests</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search guests"
            className="h-9 w-full rounded-full border bg-background pr-3 pl-9 text-sm md:w-64"
          />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="px-4 py-3 font-medium">Guest</th>
              <th scope="col" className="px-4 py-3 font-medium">Side</th>
              <th scope="col" className="px-4 py-3 font-medium">Invited to</th>
              <th scope="col" className="px-4 py-3 font-medium">Party</th>
              <th scope="col" className="px-4 py-3 font-medium">Phone</th>
              <th scope="col" className="px-4 py-3 font-medium">RSVP</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((g) => (
              <tr key={g.id} className="hover:bg-secondary/40">
                <td className="px-4 py-3 font-medium">{g.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{g.side}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {g.events.map((e) => (
                      <span key={e} className="rounded-full bg-secondary px-2 py-0.5 text-xs">{e}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 tabular-nums">{g.partySize}</td>
                <td className="px-4 py-3 text-muted-foreground tabular-nums">{g.phone}</td>
                <td className="px-4 py-3"><StatusBadge status={g.status} /></td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">No guests match.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
