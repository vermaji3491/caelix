import type { Metadata } from 'next'
import { CatalogView } from '@/components/catalog/catalog-view'
import { Container, Eyebrow } from '@/components/shared/cta'
import { getFacets, getTemplates } from '@/lib/catalog'
import { parseFilters } from '@/lib/filters'

export const metadata: Metadata = {
  title: 'Invitation templates',
  description: 'Browse digital cards, animated invitations and invitation websites for weddings, mehndi, sangeet, engagements and more.',
}

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseFilters(await searchParams)
  const [templates, facets] = await Promise.all([getTemplates(filters), getFacets()])

  return (
    <Container className="flex flex-col gap-10 pt-8 pb-8 md:pt-12">
      <header className="flex flex-col gap-4 border-b pb-10">
        <Eyebrow>The collection</Eyebrow>
        <h1 className="text-5xl leading-tight font-medium text-balance md:text-6xl">
          {filters.occasion ? `${filters.occasion} invitations` : 'Every invitation, every tradition.'}
        </h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          Filter by occasion, regional tradition, language and format. Every template can be personalised in the editor and
          previewed before you pay.
        </p>
      </header>
      <CatalogView templates={templates} facets={facets} />
    </Container>
  )
}
