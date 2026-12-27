import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-url'

/** Everything public is crawlable; the development pages are not. The hidden admin isn't listed (it answers 404 and sends noindex). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/dev', '/diagrams'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
