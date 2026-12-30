import { Suspense } from 'react'
import { CtaLink } from '@/components/shared/cta'
import { TemplateCard } from '@/components/shared/template-card'
import type { Template } from '@/lib/types'
import { ActiveFilters, ProductTabs, SearchAndSort } from './catalog-toolbar'
import { type Facets, FilterDrawer, FilterSidebar } from './filter-panel'

export function CatalogView({
  templates,
  facets,
  lockedProduct,
}: {
  templates: Template[]
  facets: Facets
  lockedProduct?: string
}) {
  return (
    <Suspense>
      <div className="flex gap-10">
        <FilterSidebar facets={facets} />
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="sticky top-16 z-20 -mx-5 flex flex-col gap-3 bg-background/95 px-5 py-3 backdrop-blur md:top-20 md:mx-0 md:px-0">
            <ProductTabs lockedProduct={lockedProduct} />
            <div className="flex flex-wrap items-center gap-3">
              <FilterDrawer facets={facets} resultCount={templates.length} />
              <div className="min-w-0 flex-1 basis-full sm:basis-0">
                <SearchAndSort />
              </div>
            </div>
            <ActiveFilters />
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {templates.length} {templates.length === 1 ? 'template' : 'templates'}
          </p>
          {templates.length ? (
            <div className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {templates.map((t, i) => (
                <TemplateCard key={t.id} template={t} priority={i === 0} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed py-20 text-center">
              <p className="font-serif text-3xl">Nothing matches just yet.</p>
              <p className="max-w-sm text-muted-foreground">
                Try removing a filter — or ask our studio to design exactly what you have in mind.
              </p>
              <CtaLink href="/bespoke" variant="outline">
                Request a bespoke design
              </CtaLink>
            </div>
          )}
        </div>
      </div>
    </Suspense>
  )
}
