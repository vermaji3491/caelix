import Link from 'next/link'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const ctaVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-soft hover:bg-primary/90 hover:shadow-lift',
        outline: 'border border-foreground/15 bg-card text-foreground hover:border-foreground/40',
        ghost: 'text-foreground hover:bg-secondary',
        gold: 'bg-gold text-gold-foreground hover:bg-gold/90',
        inverse: 'bg-background text-foreground hover:bg-background/90',
      },
      size: {
        sm: 'h-9 px-4',
        md: 'h-11 px-6',
        lg: 'h-12 px-7 text-[0.95rem]',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type CtaProps = VariantProps<typeof ctaVariants> & {
  href: string
  className?: string
  children: React.ReactNode
} & Omit<React.ComponentProps<typeof Link>, 'href' | 'className' | 'children'>

export function CtaLink({ href, variant, size, className, children, ...rest }: CtaProps) {
  return (
    <Link href={href} className={cn(ctaVariants({ variant, size }), className)} {...rest}>
      {children}
    </Link>
  )
}

export function CtaButton({
  variant,
  size,
  className,
  ...props
}: VariantProps<typeof ctaVariants> & React.ComponentProps<'button'>) {
  return <button className={cn(ctaVariants({ variant, size }), className)} {...props} />
}

export function Pill({ className, children, tone = 'default' }: { className?: string; children: React.ReactNode; tone?: 'default' | 'gold' | 'primary' | 'dark' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        tone === 'default' && 'bg-secondary text-secondary-foreground',
        tone === 'gold' && 'bg-gold/15 text-foreground ring-1 ring-gold/40',
        tone === 'primary' && 'bg-primary/10 text-primary',
        tone === 'dark' && 'bg-foreground/80 text-background backdrop-blur',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary', className)}>
      <span className="h-px w-6 bg-gold" aria-hidden="true" />
      {children}
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: string
  align?: 'left' | 'center'
  action?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'items-center text-center md:flex-col md:items-center',
      )}
    >
      <div className={cn('flex max-w-2xl flex-col gap-3', align === 'center' && 'items-center')}>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="text-4xl leading-tight font-medium text-balance md:text-5xl">{title}</h2>
        {description && <p className="leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Container({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-7xl px-5 md:px-8', className)} {...props} />
}
