'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useFilterParams } from './use-filter-params'

export interface Facets {
  occasions: string[]
  cultures: string[]
  styles: string[]
  languages: string[]
}

const priceBands = [
  { label: 'Under ₹1,000', value: '1000' },
  { label: 'Under ₹2,000', value: '2000' },
  { label: 'Under ₹4,000', value: '4000' },
]

function FacetGroup({ title, name, options }: { title: string; name: string; options: { label: string; value: string }[] }) {
  const { params, set } = useFilterParams()
  const current = params.get(name)
  return (
    <fieldset className="flex flex-col gap-1 border-b pb-5">
      <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{title}</legend>
      {options.map((o) => {
        const checked = current === o.value
        return (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-secondary',
              checked && 'text-primary',
            )}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => set(name, o.value)}
              className="size-4 rounded accent-[var(--primary)]"
            />
            {o.label}
          </label>
        )
      })}
    </fieldset>
  )
}

function Panel({ facets }: { facets: Facets }) {
  const toOpts = (arr: string[]) => arr.map((v) => ({ label: v === 'Housewarming' ? 'Housewarming / Griha Pravesh' : v, value: v }))
  return (
    <div className="flex flex-col gap-5">
      <FacetGroup title="Occasion" name="occasion" options={toOpts(facets.occasions)} />
      <FacetGroup title="Tradition" name="culture" options={toOpts(facets.cultures)} />
      <FacetGroup title="Style" name="style" options={toOpts(facets.styles)} />
      <FacetGroup title="Language" name="language" options={toOpts(facets.languages)} />
      <FacetGroup title="Price" name="maxPrice" options={priceBands} />
    </div>
  )
}

export function FilterSidebar({ facets }: { facets: Facets }) {
  return (
    <aside aria-label="Filters" className="sticky top-28 hidden max-h-[calc(100vh-8rem)] w-60 shrink-0 overflow-y-auto pr-2 lg:block">
      <Panel facets={facets} />
    </aside>
  )
}

export function FilterDrawer({ facets, resultCount }: { facets: Facets; resultCount: number }) {
  const [open, setOpen] = useState(false)
  const { params, clear } = useFilterParams()
  const active = ['occasion', 'culture', 'style', 'language', 'maxPrice'].filter((k) => params.get(k)).length
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = open ? 'hidden' : ''
    dialogRef.current?.querySelector<HTMLElement>('button:not([disabled])')?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [close, open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 items-center gap-2 rounded-full border bg-card px-4 text-sm lg:hidden"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="catalog-filters-dialog"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {active > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">{active}</span>
        )}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 animate-in bg-foreground/40 fade-in-0" onClick={close}>
            <span className="sr-only">Close filters</span>
          </button>
          <div
            ref={dialogRef}
            id="catalog-filters-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-filters-title"
            className="absolute inset-x-0 bottom-0 flex max-h-[85vh] animate-in flex-col rounded-t-3xl bg-background slide-in-from-bottom"
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 id="catalog-filters-title" className="font-serif text-2xl">Filters</h2>
              <button type="button" onClick={close} className="flex size-9 items-center justify-center rounded-full hover:bg-secondary">
                <X className="size-5" aria-hidden="true" />
                <span className="sr-only">Close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <Panel facets={facets} />
            </div>
            <div className="flex gap-3 border-t p-4">
              <button type="button" onClick={clear} className="h-12 flex-1 rounded-full border text-sm">
                Clear all
              </button>
              <button
                type="button"
                onClick={close}
                className="h-12 flex-[2] rounded-full bg-primary text-sm font-medium text-primary-foreground"
              >
                Show {resultCount} templates
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
