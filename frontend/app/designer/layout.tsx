import type { Metadata } from 'next'
import { AppShell, type NavItem } from '@/components/app-shell/app-shell'

export const metadata: Metadata = { title: { default: 'Designer studio', template: '%s · Designer · Nimantra' }, robots: { index: false } }

const nav: NavItem[] = [
  { href: '/designer', label: 'Studio', icon: 'brush' },
  { href: '/designer/submit', label: 'Submit template', icon: 'templates' },
]

export default function DesignerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell nav={nav} area="Designer studio" user={{ name: 'Ananya Das', initials: 'AD', role: 'Designer' }}>
      {children}
    </AppShell>
  )
}
