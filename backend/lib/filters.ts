import type { TemplateFilters } from './types'

type Raw = Record<string, string | string[] | undefined>

const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined

export function parseFilters(raw: Raw): TemplateFilters {
  const sort = pick(raw.sort)
  const maxPrice = Number(pick(raw.maxPrice))
  return {
    product: pick(raw.product) as TemplateFilters['product'],
    occasion: pick(raw.occasion) as TemplateFilters['occasion'],
    culture: pick(raw.culture) as TemplateFilters['culture'],
    style: pick(raw.style) as TemplateFilters['style'],
    language: pick(raw.language) as TemplateFilters['language'],
    maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
    q: pick(raw.q)?.slice(0, 80),
    sort: sort && ['popular', 'new', 'price-asc', 'price-desc'].includes(sort) ? (sort as TemplateFilters['sort']) : 'popular',
  }
}
