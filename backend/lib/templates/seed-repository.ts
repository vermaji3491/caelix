import { packageIdByProduct, packageSeed } from '../commerce/packages.ts'
import type { PackageOffer } from '../commerce/model.ts'
import { templateSeed as legacyTemplateSeed } from '../data/templates.ts'
import { templateFamilySeed } from './families.ts'
import { legacyPriceToMoney, legacyTemplateToDefinition } from './legacy-adapter.ts'
import type { TemplateDefinition, TemplateFamily } from './model.ts'
import type { TemplateRepository } from './repository.ts'
import { parseTemplateCatalog } from './schemas.ts'

function createSeedCatalog() {
  const templates = legacyTemplateSeed.map(legacyTemplateToDefinition)
  const offers: PackageOffer[] = legacyTemplateSeed.map((template) => ({
    id: `offer-${template.id}`,
    packageId: packageIdByProduct[template.product],
    templateId: template.id,
    prices: [legacyPriceToMoney(template)],
    taxTreatment: 'included',
    published: true,
  }))

  return parseTemplateCatalog({
    templates,
    families: templateFamilySeed,
    packages: packageSeed,
    offers,
  })
}

export const seedTemplateCatalog = createSeedCatalog()

export class SeedTemplateRepository implements TemplateRepository {
  private readonly catalog: ReturnType<typeof parseTemplateCatalog>

  constructor(catalog: unknown = seedTemplateCatalog) {
    this.catalog = parseTemplateCatalog(catalog)
  }

  async listPublished(): Promise<TemplateDefinition[]> {
    return this.catalog.templates.filter((template) => template.status === 'published')
  }

  async findPublishedBySlug(slug: string): Promise<TemplateDefinition | undefined> {
    return this.catalog.templates.find((template) => template.slug === slug && template.status === 'published')
  }

  async listPublishedSlugs(): Promise<string[]> {
    return this.catalog.templates
      .filter((template) => template.status === 'published')
      .map((template) => template.slug)
  }

  async listFamilies(): Promise<TemplateFamily[]> {
    return this.catalog.families
  }

  async getPackageOffers(templateId: string): Promise<PackageOffer[]> {
    return this.catalog.offers.filter((offer) => offer.templateId === templateId && offer.published)
  }

  async getPackageOffersForTemplates(templateIds: string[]): Promise<PackageOffer[]> {
    const ids = new Set(templateIds)
    return this.catalog.offers.filter((offer) => ids.has(offer.templateId) && offer.published)
  }
}

export const seedTemplateRepository: TemplateRepository = new SeedTemplateRepository()
