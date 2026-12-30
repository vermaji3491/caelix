import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 28" aria-hidden="true" className={cn('h-7 w-6', className)}>
      <path
        d="M3 27V12C3 6.5 7 2.5 12 1c5 1.5 9 5.5 9 11v15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M7 27V13.5C7 10 9.2 7.4 12 6.3c2.8 1.1 5 3.7 5 7.2V27" fill="none" stroke="var(--gold)" strokeWidth="1.2" />
      <circle cx="12" cy="17" r="1.4" fill="var(--gold)" />
    </svg>
  )
}

export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2 text-foreground', className)} aria-label="Nimantra home">
      <LogoMark />
      <span className="font-serif text-2xl font-medium tracking-tight">Nimantra</span>
    </Link>
  )
}
