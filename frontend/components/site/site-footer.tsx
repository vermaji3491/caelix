import Link from 'next/link'
import { Logo } from '@/components/brand/logo'
import { Container } from '@/components/shared/cta'

const columns = [
  {
    title: 'Shop',
    links: [
      { href: '/templates', label: 'All templates' },
      { href: '/digital-cards', label: 'Digital cards' },
      { href: '/animated-invitations', label: 'Animated invitations' },
      { href: '/invitation-websites', label: 'Invitation websites' },
      { href: '/bespoke', label: 'Bespoke design' },
    ],
  },
  {
    title: 'Occasions',
    links: [
      { href: '/templates?occasion=Wedding', label: 'Wedding' },
      { href: '/templates?occasion=Mehndi', label: 'Mehndi & Haldi' },
      { href: '/templates?occasion=Sangeet', label: 'Sangeet' },
      { href: '/templates?occasion=Engagement', label: 'Engagement' },
      { href: '/templates?occasion=Birthday', label: 'Birthday' },
      { href: '/templates?occasion=Housewarming', label: 'Griha Pravesh' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/how-it-works', label: 'How it works' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/faq', label: 'FAQs' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Account',
    links: [
      { href: '/login', label: 'Sign in' },
      { href: '/signup', label: 'Create account' },
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/designer', label: 'Designer studio' },
      { href: '/admin', label: 'Admin' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-foreground pb-24 text-background/80 lg:pb-0">
      <Container className="py-16">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <div className="flex max-w-sm flex-col gap-5">
            <Logo className="text-background" />
            <p className="text-sm leading-relaxed text-background/60">
              Digital invitations, animated films and invitation websites — designed in India for celebrations everywhere.
            </p>
            <div className="flex flex-col gap-2">
              <label htmlFor="footer-email" className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                New collections, occasionally
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-email"
                  type="email"
                  placeholder="you@example.com"
                  disabled
                  aria-describedby="footer-newsletter-status"
                  className="h-11 min-w-0 flex-1 rounded-full border border-background/20 bg-transparent px-4 text-sm text-background placeholder:text-background/40 disabled:opacity-60"
                />
                <button type="button" disabled title="Newsletter sign-up is unavailable in this prototype" className="h-11 rounded-full bg-gold px-5 text-sm font-medium text-gold-foreground disabled:cursor-not-allowed disabled:opacity-50">
                  Unavailable
                </button>
              </div>
              <p id="footer-newsletter-status" className="text-xs text-background/50">
                Newsletter sign-up is not connected; no email will be sent.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            {columns.map((col) => (
              <div key={col.title} className="flex flex-col gap-3">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-background">{col.title}</h3>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sm text-background/60 transition-colors hover:text-background">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-background/10 pt-6 text-xs text-background/50 md:flex-row md:justify-between">
          <p>© 2026 Nimantra. Design prototype — payments and accounts are not live.</p>
          <p>Prices in INR, inclusive of GST where applicable.</p>
        </div>
      </Container>
    </footer>
  )
}
