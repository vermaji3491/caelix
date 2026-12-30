import type { Money, ProductType } from './types'

export function formatMoney(money: Money, locale = 'en-IN') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: money.currency,
    maximumFractionDigits: 0,
  }).format(money.amount)
}

export function formatDate(iso: string, locale = 'en-IN', opts?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale, opts ?? { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(iso),
  )
}

export function formatNumber(n: number, locale = 'en-IN') {
  return new Intl.NumberFormat(locale).format(n)
}

export const productLabel: Record<ProductType, string> = {
  'digital-card': 'Digital Card',
  animated: 'Animated Invitation',
  website: 'Invitation Website',
}

export const productPath: Record<ProductType, string> = {
  'digital-card': '/digital-cards',
  animated: '/animated-invitations',
  website: '/invitation-websites',
}
