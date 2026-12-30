'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, Search, User, X } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { CtaLink } from '@/components/shared/cta'
import { LocaleSwitcher } from './locale-switcher'
import { cn } from '@/lib/utils'

export const primaryNav = [
  { href: '/templates', label: 'All templates' },
  { href: '/digital-cards', label: 'Digital Cards' },
  { href: '/animated-invitations', label: 'Animated' },
  { href: '/invitation-websites', label: 'Websites' },
  { href: '/bespoke', label: 'Bespoke' },
  { href: '/pricing', label: 'Pricing' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Route changes close the mobile menu after client-side navigation.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-300',
        scrolled ? 'border-b bg-background/85 backdrop-blur-md' : 'bg-background',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:h-20 md:px-8">
        <Logo />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative rounded-full px-3.5 py-2 text-sm transition-colors hover:text-foreground',
                      active ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {item.label}
                    {active && <span className="absolute inset-x-3.5 -bottom-0.5 h-px bg-gold" aria-hidden="true" />}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <LocaleSwitcher className="hidden md:block" />
          <Link
            href="/templates"
            className="flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Search className="size-[18px]" aria-hidden="true" />
            <span className="sr-only">Search templates</span>
          </Link>
          <Link
            href="/login"
            className="hidden size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground md:flex"
          >
            <User className="size-[18px]" aria-hidden="true" />
            <span className="sr-only">Sign in</span>
          </Link>
          <CtaLink href="/templates" size="sm" className="ml-2 hidden md:inline-flex">
            Start creating
          </CtaLink>
          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-full hover:bg-secondary lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 z-40 animate-in overflow-y-auto bg-background fade-in-0 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col px-5 py-6">
            {primaryNav.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                style={{ animationDelay: `${i * 40}ms` }}
                className="animate-rise border-b py-4 font-serif text-3xl"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-1 text-muted-foreground">
              <Link href="/how-it-works" className="py-2">How it works</Link>
              <Link href="/about" className="py-2">About</Link>
              <Link href="/contact" className="py-2">Contact</Link>
              <Link href="/dashboard" className="py-2">My account</Link>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <LocaleSwitcher align="left" />
            </div>
            <CtaLink href="/templates" size="lg" className="mt-6 w-full">
              Start creating
            </CtaLink>
          </nav>
        </div>
      )}
    </header>
  )
}
