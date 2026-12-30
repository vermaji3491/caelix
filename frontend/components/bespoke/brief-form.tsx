'use client'

import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { CtaButton } from '@/components/shared/cta'
import { Field, inputClass, textareaClass } from '@/components/shared/page-header'
import { cn } from '@/lib/utils'

const formats = ['Digital cards', 'Animated film', 'Invitation website', 'Print-ready suite']
const budgets = ['₹15,000 – ₹30,000', '₹30,000 – ₹60,000', '₹60,000+', 'Not sure yet']

export function BriefForm() {
  const [selected, setSelected] = useState<string[]>(['Digital cards'])
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-10 text-center" role="status">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <p className="font-serif text-3xl">Brief captured</p>
        <p className="max-w-md leading-relaxed text-muted-foreground">
          In the live product, a designer replies within one working day. This prototype doesn’t send your details anywhere.
        </p>
        <button type="button" onClick={() => setSent(false)} className="text-sm text-primary underline-offset-4 hover:underline">
          Edit brief
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
      }}
      className="flex flex-col gap-6 rounded-3xl border bg-card p-6 shadow-soft md:p-10"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Your name" id="b-name">
          <input id="b-name" required autoComplete="name" className={inputClass} placeholder="Ishita Mehra" />
        </Field>
        <Field label="Email" id="b-email">
          <input id="b-email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
        </Field>
        <Field label="Phone / WhatsApp" id="b-phone" hint="Include country code for international numbers.">
          <input id="b-phone" type="tel" autoComplete="tel" className={inputClass} placeholder="+91 98765 43210" />
        </Field>
        <Field label="First event date" id="b-date">
          <input id="b-date" type="date" className={inputClass} />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium">Formats you need</legend>
        <div className="flex flex-wrap gap-2">
          {formats.map((f) => {
            const on = selected.includes(f)
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => setSelected((s) => (on ? s.filter((x) => x !== f) : [...s, f]))}
                className={cn('rounded-full border px-4 py-2 text-sm transition-colors', on ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-foreground/40')}
              >
                {f}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Number of events" id="b-events">
          <select id="b-events" className={inputClass} defaultValue="3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n === 6 ? '6 or more' : n}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Budget" id="b-budget">
          <select id="b-budget" className={inputClass}>
            {budgets.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Tell us about your celebration" id="b-story" hint="Traditions, colours, references, anything that matters to you.">
        <textarea id="b-story" required className={textareaClass} placeholder="A three-day wedding in Udaipur. We love the colours of old Rajasthani miniatures…" />
      </Field>

      <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">Prototype form — no data is submitted.</p>
        <CtaButton type="submit" size="lg">
          Send brief to the studio
        </CtaButton>
      </div>
    </form>
  )
}
