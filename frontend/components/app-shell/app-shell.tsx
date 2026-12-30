'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  Brush,
  ClipboardList,
  Home,
  LayoutTemplate,
  Mail,
  Package,
  Settings,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { LogoMark } from '@/components/brand/logo'
import { cn } from '@/lib/utils'

const icons: Record<string, LucideIcon> = {
  home: Home,
  mail: Mail,
  users: Users,
  package: Package,
  settings: Settings,
  chart: BarChart3,
  orders: ClipboardList,
  templates: LayoutTemplate,
  sparkles: Sparkles,
  brush: Brush,
}

export interface NavItem {
  href: string
  label: string
  icon: keyof typeof icons
}

export function AppShell({
  nav,
  area,
  user,
  action,
  children,
}: {
  nav: NavItem[]
  area: string
  user: { name: string; initials: string; role: string }
  action?: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isActive = (href: string) => (href === nav[0].href ? pathname === href : pathname.startsWith(href))

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <Link href="/" className="flex items-center gap-2 px-6 py-6 text-sidebar-foreground">
          <LogoMark />
          <span className="font-serif text-2xl">Nimantra</span>
        </Link>
        <p className="px-6 pb-3 text-[11px] font-semibold tracking-[0.2em] text-sidebar-foreground/50 uppercase">{area}</p>
        <nav aria-label={area} className="flex-1 px-3">
          <ul className="flex flex-col gap-0.5">
            {nav.map((n) => {
              const Icon = icons[n.icon]
              const active = isActive(n.href)
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                      active ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                    )}
                  >
                    <Icon className={cn('size-[18px]', active && 'text-sidebar-primary')} aria-hidden="true" />
                    {n.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="m-3 flex items-center gap-3 rounded-xl border border-sidebar-border p-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
            {user.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm">{user.name}</p>
            <p className="text-xs text-sidebar-foreground/50">{user.role}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-5 md:px-8">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <LogoMark />
              <span className="font-serif text-xl">Nimantra</span>
            </Link>
            <p className="hidden text-sm text-muted-foreground lg:block">
              Prototype · sample data only
            </p>
            <div className="flex items-center gap-2">{action}</div>
          </div>
          <nav aria-label={`${area} mobile`} className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={isActive(n.href) ? 'page' : undefined}
                className={cn(
                  'shrink-0 rounded-full px-3.5 py-1.5 text-sm',
                  isActive(n.href) ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </header>
        <main id="main" className="flex-1 px-5 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  )
}

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-4xl font-medium md:text-5xl">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border bg-card p-5 shadow-soft">
      <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">{label}</p>
      <p className="font-serif text-4xl leading-none">{value}</p>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}

export function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('flex flex-col rounded-2xl border bg-card shadow-soft', className)}>
      <div className="flex items-center justify-between gap-4 border-b px-5 py-4">
        <h2 className="font-sans text-sm font-semibold">{title}</h2>
        {action}
      </div>
      <div className="flex-1">{children}</div>
    </section>
  )
}

const statusTone: Record<string, string> = {
  Published: 'bg-primary/10 text-primary',
  Paid: 'bg-primary/10 text-primary',
  Attending: 'bg-primary/10 text-primary',
  Approved: 'bg-primary/10 text-primary',
  Delivered: 'bg-primary/10 text-primary',
  Live: 'bg-primary/10 text-primary',
  Draft: 'bg-secondary text-muted-foreground',
  Awaiting: 'bg-gold/15 text-foreground',
  Pending: 'bg-gold/15 text-foreground',
  'In review': 'bg-gold/15 text-foreground',
  'Needs review': 'bg-gold/15 text-foreground',
  'In production': 'bg-gold/15 text-foreground',
  'Changes requested': 'bg-destructive/10 text-destructive',
  Declined: 'bg-destructive/10 text-destructive',
  Refunded: 'bg-destructive/10 text-destructive',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', statusTone[status] ?? 'bg-secondary text-muted-foreground')}>
      {status}
    </span>
  )
}
