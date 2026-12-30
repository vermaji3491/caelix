'use client'

import { createContext, useContext, useMemo, useState } from 'react'

export const regions = [
  { code: 'IN', name: 'India', locale: 'en-IN' },
  { code: 'AE', name: 'United Arab Emirates', locale: 'en-AE' },
  { code: 'GB', name: 'United Kingdom', locale: 'en-GB' },
  { code: 'US', name: 'United States', locale: 'en-US' },
  { code: 'SG', name: 'Singapore', locale: 'en-SG' },
  { code: 'CA', name: 'Canada', locale: 'en-CA' },
  { code: 'AU', name: 'Australia', locale: 'en-AU' },
] as const

export const languages = [
  { code: 'en', name: 'English', available: true },
  { code: 'hi', name: 'हिन्दी', available: false },
  { code: 'ta', name: 'தமிழ்', available: false },
] as const

export const currencies = [
  { code: 'INR', symbol: '₹', available: true },
  { code: 'USD', symbol: '$', available: false },
  { code: 'GBP', symbol: '£', available: false },
  { code: 'AED', symbol: 'د.إ', available: false },
] as const

type RegionCode = (typeof regions)[number]['code']
type LanguageCode = (typeof languages)[number]['code']

interface LocaleState {
  region: RegionCode
  language: LanguageCode
  currency: 'INR'
  locale: string
  setRegion: (r: RegionCode) => void
  setLanguage: (l: LanguageCode) => void
}

const LocaleContext = createContext<LocaleState | null>(null)

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [region, setRegion] = useState<RegionCode>('IN')
  const [language, setLanguage] = useState<LanguageCode>('en')

  const value = useMemo<LocaleState>(
    () => ({
      region,
      language,
      currency: 'INR',
      locale: regions.find((r) => r.code === region)?.locale ?? 'en-IN',
      setRegion,
      setLanguage,
    }),
    [region, language],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider')
  return ctx
}
