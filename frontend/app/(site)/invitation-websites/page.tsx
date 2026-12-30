import type { Metadata } from 'next'
import { renderProductPage } from '@/lib/product-page'

export const metadata: Metadata = {
  title: 'Invitation websites',
  description: 'Interactive wedding and event websites with multi-event schedules, travel details and guest RSVPs.',
}

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return renderProductPage('website', searchParams)
}
