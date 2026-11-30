import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-url'

/** Everything public is crawlable; the admin (and /cms, its old address) and the development pages are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/cms', '/dev', '/diagrams'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
