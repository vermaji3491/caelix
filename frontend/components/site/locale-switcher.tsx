'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Globe } from 'lucide-react'
import { currencies, languages, regions, useLocale } from '@/components/providers/locale-provider'
import { cn } from '@/lib/utils'

export function LocaleSwitcher({ className, align = 'right' }: { className?: string; align?: 'left' | 'right' }) {
  const { region, language, currency, setRegion, setLanguage } = useLocale()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex h-9 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <Globe className="size-4" aria-hidden="true" />
        <span>
          {region} · {currency === 'INR' ? '₹' : currency} {currency}
        </span>
        <span className="sr-only">Change region, language and currency</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Region and language"
          className={cn(
            'absolute top-11 z-50 w-80 animate-in rounded-2xl border bg-popover p-5 text-popover-foreground shadow-lift fade-in-0 zoom-in-95',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Ship to region</legend>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value as typeof region)}
              className="h-10 rounded-lg border bg-card px-3 text-sm"
              aria-label="Region"
            >
              {regions.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name}
                </option>
              ))}
            </select>
          </fieldset>

          <fieldset className="mt-5 flex flex-col gap-1">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Language</legend>
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                disabled={!l.available}
                onClick={() => setLanguage(l.code)}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
              >
                <span>{l.name}</span>
                {language === l.code ? (
                  <Check className="size-4 text-primary" aria-label="Selected" />
                ) : (
                  !l.available && <span className="text-xs text-muted-foreground">Coming soon</span>
                )}
              </button>
            ))}
          </fieldset>

          <fieldset className="mt-5">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Currency</legend>
            <div className="flex flex-wrap gap-2">
              {currencies.map((c) => (
                <span
                  key={c.code}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs',
                    c.available ? 'border-primary bg-primary/5 text-primary' : 'text-muted-foreground opacity-60',
                  )}
                >
                  {c.symbol} {c.code}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Prices are shown and charged in INR. Local currency display is planned for international customers.
            </p>
          </fieldset>
        </div>
      )}
    </div>
  )
}
