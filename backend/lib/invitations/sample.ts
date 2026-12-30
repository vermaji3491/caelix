import type { InvitationContent } from './model'

export const sampleInvitationContent: InvitationContent = {
  defaultLocale: 'en',
  hosts: [
    {
      id: 'sample-host-1',
      names: { en: 'Ishita', hi: 'इशिता' },
      relationship: { en: 'Bride', hi: 'दुल्हन' },
    },
    {
      id: 'sample-host-2',
      names: { en: 'Kabir', hi: 'कबीर' },
      relationship: { en: 'Groom', hi: 'दूल्हा' },
    },
  ],
  events: [
    {
      id: 'sample-event-mehndi',
      title: { en: 'Mehndi', hi: 'मेहंदी' },
      description: { en: 'An evening of music, colour and henna.' },
      startsAt: '2027-02-12T10:30:00.000Z',
      timeZone: 'Asia/Kolkata',
      venue: {
        name: { en: 'Zenana Mahal Gardens' },
        address: { en: 'City Palace Complex, Udaipur, Rajasthan' },
        latitude: 24.5764,
        longitude: 73.6835,
        mapUrl: 'https://maps.google.com/?q=24.5764,73.6835',
      },
    },
    {
      id: 'sample-event-sangeet',
      title: { en: 'Sangeet' },
      description: { en: 'Dinner and family performances.' },
      startsAt: '2027-02-13T14:00:00.000Z',
      timeZone: 'Asia/Kolkata',
      venue: {
        name: { en: 'Durbar Hall' },
        address: { en: 'City Palace, Udaipur, Rajasthan' },
      },
    },
    {
      id: 'sample-event-wedding',
      title: { en: 'Wedding ceremony', hi: 'विवाह समारोह' },
      description: { en: 'The ceremony will be followed by a reception.' },
      startsAt: '2027-02-14T12:30:00.000Z',
      timeZone: 'Asia/Kolkata',
      venue: {
        name: { en: 'Lakeside Terrace' },
        address: { en: 'Udaipur, Rajasthan' },
      },
    },
  ],
  message: {
    en: 'We would be honoured by your presence and blessings.',
    hi: 'आपकी उपस्थिति और आशीर्वाद हमारे लिए अनमोल होंगे।',
  },
  photos: [
    { id: 'sample-photo-couple', src: '/images/couple.webp', alt: { en: 'Couple portrait' }, role: 'cover' },
    { id: 'sample-photo-venue', src: '/images/venue.webp', alt: { en: 'Wedding venue' }, role: 'venue' },
  ],
}
