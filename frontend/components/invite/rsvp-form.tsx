'use client'

import { useState } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export function RsvpForm({ events }: { events: string[] }) {
  const [attending, setAttending] = useState<Record<string, boolean>>(Object.fromEntries(events.map((e) => [e, true])))
  const [party, setParty] = useState(2)
  const [done, setDone] = useState<string | null>(null)

  if (done)
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <p className="font-serif text-4xl">Thank you, {done.split(' ')[0]}!</p>
        <p className="max-w-sm text-muted-foreground">
          Your response has been noted for {Object.values(attending).filter(Boolean).length} event(s). (Prototype — not saved.)
        </p>
        <button type="button" onClick={() => setDone(null)} className="text-sm text-primary underline-offset-4 hover:underline">
          Change response
        </button>
      </div>
    )

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const name = new FormData(e.currentTarget).get('name') as string
        setDone(name || 'friend')
      }}
      className="flex flex-col gap-6"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Your name</span>
          <input name="name" required autoComplete="name" className="h-11 rounded-xl border bg-card px-4 focus:border-primary focus:outline-none" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Phone or email</span>
          <input name="contact" required className="h-11 rounded-xl border bg-card px-4 focus:border-primary focus:outline-none" />
        </label>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Which events will you attend?</legend>
        {events.map((e) => (
          <div key={e} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3">
            <span>{e}</span>
            <div role="group" aria-label={`${e} attendance`} className="flex rounded-full bg-secondary p-1 text-xs">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={attending[e] === v}
                  onClick={() => setAttending((a) => ({ ...a, [e]: v }))}
                  className={cn('rounded-full px-3 py-1.5', attending[e] === v && (v ? 'bg-primary text-primary-foreground' : 'bg-foreground text-background'))}
                >
                  {v ? 'Joyfully accept' : 'Regretfully decline'}
                </button>
              ))}
            </div>
          </div>
        ))}
      </fieldset>

      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium" id="party-label">Party size</span>
          <div className="flex items-center gap-3" role="group" aria-labelledby="party-label">
            <button type="button" onClick={() => setParty((p) => Math.max(1, p - 1))} className="flex size-11 items-center justify-center rounded-full border bg-card">
              <Minus className="size-4" aria-hidden="true" />
              <span className="sr-only">Fewer guests</span>
            </button>
            <span className="w-8 text-center font-serif text-3xl tabular-nums" aria-live="polite">{party}</span>
            <button type="button" onClick={() => setParty((p) => Math.min(8, p + 1))} className="flex size-11 items-center justify-center rounded-full border bg-card">
              <Plus className="size-4" aria-hidden="true" />
              <span className="sr-only">More guests</span>
            </button>
          </div>
        </div>
        <label className="flex flex-1 flex-col gap-1.5 text-sm">
          <span className="font-medium">Dietary preferences</span>
          <select className="h-11 rounded-xl border bg-card px-4">
            <option>No preference</option>
            <option>Vegetarian</option>
            <option>Jain</option>
            <option>Vegan</option>
            <option>Gluten-free</option>
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">A note for the couple (optional)</span>
        <textarea rows={3} className="rounded-xl border bg-card px-4 py-3 leading-relaxed focus:border-primary focus:outline-none" />
      </label>

      <button type="submit" className="h-12 rounded-full bg-primary text-sm font-medium text-primary-foreground shadow-soft hover:bg-primary/90">
        Send RSVP
      </button>
    </form>
  )
}
