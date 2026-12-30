import { notFound } from 'next/navigation'
import { ProductLanding } from '@/components/product/product-landing'
import { getFacets, getProduct, getTemplates } from './catalog'
import { parseFilters } from './filters'
import type { ProductType } from './types'

export async function renderProductPage(type: ProductType, searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const filters = { ...parseFilters(await searchParams), product: type }
  const [product, templates, facets] = await Promise.all([getProduct(type), getTemplates(filters), getFacets()])
  if (!product) notFound()
  return <ProductLanding product={product} templates={templates} facets={facets} />
}
