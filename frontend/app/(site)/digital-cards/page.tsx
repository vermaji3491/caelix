import type { Metadata } from 'next'
import { renderProductPage } from '@/lib/product-page'

export const metadata: Metadata = {
  title: 'Digital invitation cards',
  description: 'Print-quality digital wedding and celebration cards, exported for WhatsApp, email and print.',
}

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return renderProductPage('digital-card', searchParams)
}
