import type { Metadata } from 'next'
import { renderProductPage } from '@/lib/product-page'

export const metadata: Metadata = {
  title: 'Animated video invitations',
  description: 'Cinematic animated invitations with music for Instagram Stories, WhatsApp and email.',
}

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return renderProductPage('animated', searchParams)
}
