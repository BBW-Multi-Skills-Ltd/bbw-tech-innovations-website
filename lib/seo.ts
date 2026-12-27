import type { Metadata } from 'next'
import type { Project } from '@/lib/data/projects'
import { SERVICES, TECHNOLOGIES } from '@/lib/content/site'
import { shownFaqs } from '@/lib/data/siteContent'
import type { SiteContent } from '@/lib/site-content'
import { SITE_URL } from '@/lib/site-url'

// Search and sharing: page titles, descriptions, share cards and the
// structured data (JSON-LD) Google and AI tools read. Built from the site's
// own content; nothing here is invented.

export const SITE_NAME = 'BBW Tech Innovations'

/** The homepage's title in search results (about 60 characters, no template). */
export const HOME_TITLE = 'BBW Tech Innovations · Websites, Apps & Software in Nigeria'

/** The homepage's description in search results (under 160 characters). */
export const HOME_DESCRIPTION =
  'BBW Tech Innovations, in Ibadan, Nigeria, builds websites, mobile apps and business software that help businesses work smarter and grow.'

/** The homepage's share image (app/opengraph-image.tsx). A page that sets openGraph must send it again, or it has none. */
const SHARE_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: `${SITE_NAME}: websites, apps and software` }

/** Full Open Graph + X card for a page that has no share image of its own. */
export function shareMeta(path: string, title: string, description: string): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: { type: 'website', url: path, siteName: SITE_NAME, locale: 'en_NG', title, description, images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE.url] },
  }
}

const ORG_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`

/** "Ibadan, Nigeria" → a postal address with just the town and country (no street: none is published). */
function address(location: string) {
  const [locality, country] = location.split(',').map(part => part.trim())
  if (!locality) return undefined
  return {
    '@type': 'PostalAddress',
    addressLocality: locality,
    ...(/nigeria/i.test(country ?? '') ? { addressCountry: 'NG' } : country ? { addressCountry: country } : {}),
  }
}

/** The WhatsApp number in international form (+234…), as the site's WhatsApp links use it. */
function phone(number?: string) {
  let digits = number?.replace(/\D/g, '') ?? ''
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = `234${digits.slice(1)}`
  return digits.length >= 8 ? `+${digits}` : undefined
}

/** The homepage: who BBW Tech is, where, what it offers, how to reach it, and its profiles. */
export function homeJsonLd({ companyDetails, socialLinks }: Pick<SiteContent, 'companyDetails' | 'socialLinks'>) {
  const sameAs = socialLinks.filter(link => link.isEnabled && /^https?:\/\//.test(link.url)).map(link => link.url)
  const telephone = phone(companyDetails.whatsapp)
  const email = companyDetails.email?.trim()
  const place = address(companyDetails.location ?? '')
  const faqs = shownFaqs(companyDetails)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_NAME,
        alternateName: 'BBW Tech',
        url: SITE_URL,
        logo: `${SITE_URL}/logos/bbw-icon-512.png`,
        description: HOME_DESCRIPTION,
        ...(place ? { address: place } : {}),
        ...(email ? { email } : {}),
        ...(telephone || email
          ? { contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', ...(telephone ? { telephone } : {}), ...(email ? { email } : {}), availableLanguage: 'en' } }
          : {}),
        ...(sameAs.length ? { sameAs } : {}),
        parentOrganization: {
          '@type': 'Organization',
          name: 'BBW Multi-Skills Ltd',
          founder: { '@type': 'Person', name: 'Prosper Matarh', url: 'https://prospermatarh.com' },
        },
        knowsAbout: TECHNOLOGIES.filter(tech => tech !== 'And more'),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'What we build',
          itemListElement: SERVICES.map(service => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: service.title, description: service.desc },
          })),
        },
      },
      { '@type': 'WebSite', '@id': WEBSITE_ID, name: SITE_NAME, url: SITE_URL, inLanguage: 'en', publisher: { '@id': ORG_ID } },
      // The homepage FAQ, exactly as shown on the page.
      ...(faqs.length
        ? [{
            '@type': 'FAQPage',
            url: `${SITE_URL}/#faq`,
            mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
          }]
        : []),
    ],
  }
}

/** A case study: an article by BBW Tech about one project, with its breadcrumb. */
export function caseStudyJsonLd(project: Pick<Project, 'id' | 'name' | 'tagline'>, description: string | undefined) {
  const url = `${SITE_URL}/work/${project.id}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: `${project.name}: ${project.tagline}`.slice(0, 110),
        ...(description ? { description } : {}),
        url,
        mainEntityOfPage: url,
        image: `${url}/opengraph-image`,
        inLanguage: 'en',
        author: { '@id': ORG_ID },
        publisher: { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME, logo: `${SITE_URL}/logos/bbw-icon-512.png` },
        isPartOf: { '@id': WEBSITE_ID },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: project.name, item: url },
        ],
      },
    ],
  }
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so text can't close the tag. */
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')
