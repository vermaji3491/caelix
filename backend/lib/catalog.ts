import 'server-only'
import { productSeed } from './data/products'
import type { PackageOffer } from './commerce/model'
import type { Product, ProductType, Template, TemplateFilters } from './types'
import { templateDefinitionToLegacy } from './templates/legacy-adapter'
import type { TemplateDefinition } from './templates/model'
import { seedTemplateRepository } from './templates/seed-repository'

async function toLegacyTemplates(definitions?: Awaited<ReturnType<typeof seedTemplateRepository.listPublished>>): Promise<Template[]> {
  const rows = definitions ?? (await seedTemplateRepository.listPublished())
  const offers = await seedTemplateRepository.getPackageOffersForTemplates(rows.map((definition) => definition.id))
  const offerByTemplate = new Map(offers.map((offer) => [offer.templateId, offer]))
  return rows.map((definition) => templateDefinitionToLegacy(definition, offerByTemplate.get(definition.id)))
}

/**
 * Compatibility facade for current pages. Template access is delegated to the
 * validated repository while existing callers continue to receive the legacy view.
 */

export async function getProducts(): Promise<Product[]> {
  return productSeed
}

export async function getProduct(type: ProductType): Promise<Product | undefined> {
  return productSeed.find((p) => p.type === type)
}

export async function getTemplates(filters: TemplateFilters = {}): Promise<Template[]> {
  const q = filters.q?.trim().toLowerCase()
  const templates = await toLegacyTemplates()
  const result = templates.filter((t) => {
    if (filters.product && t.product !== filters.product) return false
    if (filters.occasion && t.occasion !== filters.occasion) return false
    if (filters.culture && t.culture !== filters.culture) return false
    if (filters.style && t.style !== filters.style) return false
    if (filters.language && !t.languages.includes(filters.language)) return false
    if (filters.maxPrice && t.price.amount > filters.maxPrice) return false
    if (q) {
      const hay = `${t.name} ${t.occasion} ${t.culture} ${t.style} ${t.summary}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  switch (filters.sort) {
    case 'new':
      return result.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew) || a.rank - b.rank)
    case 'price-asc':
      return result.sort((a, b) => a.price.amount - b.price.amount)
    case 'price-desc':
      return result.sort((a, b) => b.price.amount - a.price.amount)
    default:
      return result.sort((a, b) => a.rank - b.rank)
  }
}

export async function getTemplate(slug: string): Promise<Template | undefined> {
  const definition = await seedTemplateRepository.findPublishedBySlug(slug)
  if (!definition) return undefined

  const offers = await seedTemplateRepository.getPackageOffers(definition.id)
  return templateDefinitionToLegacy(definition, offers[0])
}

export async function getRelatedTemplates(template: Template, limit = 4): Promise<Template[]> {
  return (await toLegacyTemplates())
    .filter((t) => t.slug !== template.slug && (t.occasion === template.occasion || t.product === template.product))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
}

export async function getFacets() {
  const uniq = <T,>(arr: T[]) => Array.from(new Set(arr))
  const templates = await toLegacyTemplates()
  return {
    occasions: uniq(templates.map((t) => t.occasion)),
    cultures: uniq(templates.map((t) => t.culture)),
    styles: uniq(templates.map((t) => t.style)),
    languages: uniq(templates.flatMap((t) => t.languages)),
  }
}

export async function getAllTemplateSlugs() {
  return seedTemplateRepository.listPublishedSlugs()
}

export async function getTemplateDefinitions(): Promise<TemplateDefinition[]> {
  return seedTemplateRepository.listPublished()
}

export async function getTemplateDefinition(slug: string): Promise<TemplateDefinition | undefined> {
  return seedTemplateRepository.findPublishedBySlug(slug)
}

export async function getTemplateOffers(): Promise<PackageOffer[]> {
  const templates = await seedTemplateRepository.listPublished()
  return seedTemplateRepository.getPackageOffersForTemplates(templates.map((template) => template.id))
}
