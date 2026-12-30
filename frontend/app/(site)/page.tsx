import { BespokeBanner } from '@/components/home/bespoke-banner'
import { FeaturedTemplates } from '@/components/home/featured-templates'
import { Hero } from '@/components/home/hero'
import { OccasionRail } from '@/components/home/occasion-rail'
import { ProductTrio } from '@/components/home/product-trio'
import { Promises } from '@/components/home/promises'
import { Steps } from '@/components/home/steps'
import { WebsiteShowcase } from '@/components/home/website-showcase'
import { Container, CtaLink, SectionHeading } from '@/components/shared/cta'
import { FaqList, faqs } from '@/components/shared/faq-list'
import { getProducts, getTemplates } from '@/lib/catalog'

export default async function HomePage() {
  const [products, templates] = await Promise.all([getProducts(), getTemplates({ sort: 'popular' })])
  const featured = templates.slice(0, 8)

  return (
    <>
      <Hero />
      <Promises />
      <ProductTrio products={products} />
      <OccasionRail />
      <FeaturedTemplates templates={featured} />
      <WebsiteShowcase />
      <Steps />
      <BespokeBanner />
      <section className="py-16 md:py-24" aria-labelledby="faq-heading">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-6">
            <SectionHeading eyebrow="Questions" title={<span id="faq-heading">Good to know.</span>} />
            <CtaLink href="/faq" variant="outline" className="self-start">
              All FAQs
            </CtaLink>
          </div>
          <FaqList items={faqs.slice(0, 4)} />
        </Container>
      </section>
    </>
  )
}
