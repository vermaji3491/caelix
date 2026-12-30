import type { Metadata } from 'next'
import { AppShell, type NavItem } from '@/components/app-shell/app-shell'
import { CtaLink } from '@/components/shared/cta'
import { demoUser } from '@/lib/data/account'

export const metadata: Metadata = { title: { default: 'Dashboard', template: '%s · Dashboard · Nimantra' }, robots: { index: false } }

const nav: NavItem[] = [
  { href: '/dashboard', label: 'Overview', icon: 'home' },
  { href: '/dashboard/invitations', label: 'My invitations', icon: 'mail' },
  { href: '/dashboard/guests', label: 'Guests & RSVPs', icon: 'users' },
  { href: '/dashboard/orders', label: 'Orders', icon: 'package' },
  { href: '/dashboard/settings', label: 'Settings', icon: 'settings' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      nav={nav}
      area="My account"
      user={{ name: demoUser.name, initials: demoUser.initials, role: 'Customer' }}
      action={
        <CtaLink href="/templates" size="sm">
          New invitation
        </CtaLink>
      }
    >
      {children}
    </AppShell>
  )
}
