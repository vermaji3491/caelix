import type { MoneyAmount } from './model'

export function isSupportedCurrencyCode(currency: string): boolean {
  return /^[A-Z]{3}$/.test(currency) && Intl.supportedValuesOf('currency').includes(currency)
}

export function currencyMinorUnitDigits(currency: string): number | undefined {
  if (!isSupportedCurrencyCode(currency)) return undefined

  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
  }).resolvedOptions().maximumFractionDigits
}

export function moneyFromMajorUnits(amount: number, currency: string): MoneyAmount {
  const fractionDigits = currencyMinorUnitDigits(currency)
  if (fractionDigits === undefined) {
    throw new RangeError(`Unsupported ISO 4217 currency code "${currency}".`)
  }
  if (!Number.isFinite(amount) || amount < 0) {
    throw new RangeError('Money amount must be a finite, non-negative number.')
  }

  const multiplier = 10 ** fractionDigits
  const scaled = amount * multiplier
  const rounded = Math.round(scaled)
  if (!Number.isSafeInteger(rounded) || Math.abs(scaled - rounded) > 1e-8) {
    throw new RangeError(`Amount has more precision than ${currency} supports.`)
  }

  return { currency, amountMinor: rounded }
}

export function majorUnitsFromMoney(money: MoneyAmount): number {
  const fractionDigits = currencyMinorUnitDigits(money.currency)
  if (fractionDigits === undefined) {
    throw new RangeError(`Unsupported ISO 4217 currency code "${money.currency}".`)
  }
  if (!Number.isSafeInteger(money.amountMinor) || money.amountMinor < 0) {
    throw new RangeError('Money amount must be a safe, non-negative integer in minor units.')
  }

  return money.amountMinor / 10 ** fractionDigits
}

export function formatMoneyAmount(money: MoneyAmount, locale = 'en'): string {
  const fractionDigits = currencyMinorUnitDigits(money.currency)
  if (fractionDigits === undefined) {
    throw new RangeError(`Unsupported ISO 4217 currency code "${money.currency}".`)
  }
  if (!Number.isSafeInteger(money.amountMinor) || money.amountMinor < 0) {
    throw new RangeError('Money amount must be a safe, non-negative integer in minor units.')
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: money.currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(money.amountMinor / 10 ** fractionDigits)
}
