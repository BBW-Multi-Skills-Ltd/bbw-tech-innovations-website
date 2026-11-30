import { OG_SIZE, ogImage } from '@/lib/og'

export const alt = 'BBW Tech Innovations: digital products and technology solutions'
export const size = OG_SIZE
export const contentType = 'image/png'

/** The share image for the homepage (and any page without its own): the site's own words. */
export default async function Image() {
  return ogImage({
    label: 'Digital Products & Technology Solutions',
    title: 'BBW Tech',
    accent: 'Innovations',
    line: 'We build websites, applications, SaaS products, and intelligent digital systems for businesses ready to grow.',
    footer: 'The technology arm of BBW Multi-Skills Ltd',
  })
}
