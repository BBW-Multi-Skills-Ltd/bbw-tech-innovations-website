import type { MetadataRoute } from 'next'
import { getCaseStudySlugs } from '@/lib/case-studies/data'
import { SITE_URL } from '@/lib/site-url'

/** The homepage, the privacy policy, and every live case study (published, not coming soon). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getCaseStudySlugs()
  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    ...slugs.map(slug => ({ url: `${SITE_URL}/work/${slug}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
