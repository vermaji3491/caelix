import type { PackageOffer } from '@/lib/commerce/model'
import type { TemplateDefinition, TemplateFamily } from './model'

export interface TemplateRepository {
  listPublished(): Promise<TemplateDefinition[]>
  findPublishedBySlug(slug: string): Promise<TemplateDefinition | undefined>
  listPublishedSlugs(): Promise<string[]>
  listFamilies(): Promise<TemplateFamily[]>
  getPackageOffers(templateId: string): Promise<PackageOffer[]>
  getPackageOffersForTemplates(templateIds: string[]): Promise<PackageOffer[]>
}
