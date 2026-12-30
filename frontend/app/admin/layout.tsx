import type { Metadata } from 'next'
import { AppShell, type NavItem } from '@/components/app-shell/app-shell'

export const metadata: Metadata = { title: { default: 'Admin', template: '%s · Admin · Nimantra' }, robots: { index: false } }

const nav: NavItem[] = [
  { href: '/admin', label: 'Overview', icon: 'chart' },
  { href: '/admin/orders', label: 'Orders', icon: 'orders' },
  { href: '/admin/templates', label: 'Catalogue', icon: 'templates' },
  { href: '/admin/bespoke', label: 'Bespoke pipeline', icon: 'sparkles' },
  { href: '/admin/customers', label: 'Customers', icon: 'users' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      nav={nav}
      area="Administration"
      user={{ name: 'Operations', initials: 'OP', role: 'Admin' }}
      action={<span className="rounded-full bg-gold/15 px-3 py-1 text-xs ring-1 ring-gold/40">Sample data</span>}
    >
      {children}
    </AppShell>
  )
}
