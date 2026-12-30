import type { Product } from '../types'

export const productSeed: Product[] = [
  {
    type: 'digital-card',
    name: 'Digital Cards',
    slug: 'digital-cards',
    tagline: 'Print-quality cards, made for WhatsApp and email.',
    description:
      'Beautifully typeset invitation cards for every ceremony — exported as print-ready PDFs and lightweight images sized for messaging apps.',
    startingPrice: { amount: 499, currency: 'INR' },
    delivery: 'Instant download after checkout',
    image: '/images/tpl-royal-mughal.webp',
    includes: ['Up to 4 ceremony cards', 'PDF, PNG and WhatsApp JPG', 'Unlimited edits for 30 days', 'Bilingual text'],
  },
  {
    type: 'animated',
    name: 'Animated Invitations',
    slug: 'animated-invitations',
    tagline: 'Short cinematic films with music, ready to share.',
    description:
      'Motion invitations with layered illustration, licensed music and your details — exported in vertical, square and landscape formats.',
    startingPrice: { amount: 1299, currency: 'INR' },
    delivery: 'Rendered in minutes',
    image: '/images/tpl-marigold-mehndi.webp',
    includes: ['30–60 second film', '9:16, 1:1 and 16:9 exports', 'Licensed music library', 'Photo scenes'],
  },
  {
    type: 'website',
    name: 'Invitation Websites',
    slug: 'invitation-websites',
    tagline: 'A private home for every event, guest and RSVP.',
    description:
      'Interactive invitation websites with multi-event schedules, travel details, galleries and guest RSVPs — managed from one dashboard.',
    startingPrice: { amount: 2999, currency: 'INR' },
    delivery: 'Live on your own link',
    image: '/images/venue.webp',
    includes: ['Custom link', 'Per-event RSVP & guest list', 'Travel, stay & maps', 'Hosted for 12 months'],
  },
]
