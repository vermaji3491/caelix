'use client'

import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useFilterParams } from './use-filter-params'

const productTabs = [
  { label: 'All formats', value: '' },
  { label: 'Digital Cards', value: 'digital-card' },
  { label: 'Animated', value: 'animated' },
  { label: 'Websites', value: 'website' },
]

const labels: Record<string, string> = { maxPrice: 'Under ₹' }

export function ProductTabs({ lockedProduct }: { lockedProduct?: string }) {
  const { params, set } = useFilterParams()
  if (lockedProduct) return null
  const current = params.get('product') ?? ''
  return (
    <div role="group" aria-label="Format filters" className="no-scrollbar flex gap-2 overflow-x-auto">
      {productTabs.map((t) => (
        <button
          key={t.label}
          type="button"
          aria-pressed={current === t.value}
          onClick={() => set('product', t.value || null)}
          className={cn(
            'h-10 shrink-0 rounded-full border px-4 text-sm transition-colors',
            current === t.value ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:border-foreground/40',
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function SearchAndSort() {
  const { params, set, pending } = useFilterParams()
  const [q, setQ] = useState(params.get('q') ?? '')

  useEffect(() => {
    const id = setTimeout(() => {
      if ((params.get('q') ?? '') !== q) set('q', q || null)
    }, 300)
    return () => clearTimeout(id)
  }, [q, params, set])

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search templates</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, tradition or style"
          className="h-10 w-full min-w-0 rounded-full border bg-card pr-3 pl-10 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none sm:pr-4"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <span className="hidden text-muted-foreground sm:inline">Sort</span>
        <select
          value={params.get('sort') ?? 'popular'}
          onChange={(e) => set('sort', e.target.value === 'popular' ? null : e.target.value)}
          className="h-10 max-w-[148px] shrink-0 rounded-full border bg-card px-2 text-xs sm:max-w-none sm:px-3 sm:text-sm"
          aria-label="Sort templates"
        >
          <option value="popular">Popular</option>
          <option value="new">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </label>
      <span aria-live="polite" className="sr-only">
        {pending ? 'Updating results' : ''}
      </span>
    </div>
  )
}

export function ActiveFilters() {
  const { params, set, clear } = useFilterParams()
  const keys = ['occasion', 'culture', 'style', 'language', 'maxPrice']
  const active = keys.filter((k) => params.get(k))
  if (!active.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      {active.map((k) => (
        <button
          key={k}
          type="button"
          onClick={() => set(k, null)}
          className="flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary hover:bg-primary/15"
        >
          {labels[k] ?? ''}
          {k === 'maxPrice' ? Number(params.get(k)).toLocaleString('en-IN') : params.get(k)}
          <X className="size-3.5" aria-hidden="true" />
          <span className="sr-only">Remove filter</span>
        </button>
      ))}
      <button type="button" onClick={clear} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        Clear all
      </button>
    </div>
  )
}
