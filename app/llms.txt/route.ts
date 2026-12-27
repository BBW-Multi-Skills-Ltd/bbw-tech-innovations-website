import { cacheLife, cacheTag } from 'next/cache'
import { getCaseStudySlugs } from '@/lib/case-studies/data'
import { liveSiteUrl } from '@/lib/case-studies/from-project'
import { realValue } from '@/lib/case-studies/text'
import { shownFaqs } from '@/lib/data/siteContent'
import { COMPANY_PILLARS, SERVICES, TECHNOLOGIES } from '@/lib/content/site'
import { HOME_DESCRIPTION, SITE_NAME } from '@/lib/seo'
import { CONTENT_TAG, getSiteContent } from '@/lib/site-content'
import { SITE_URL } from '@/lib/site-url'
import { whatsappLink } from '@/lib/whatsapp'

const PLATFORM_NAMES: Record<string, string> = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', linkedin: 'LinkedIn', x: 'X', twitter: 'X', youtube: 'YouTube', github: 'GitHub', whatsapp: 'WhatsApp' }
const platformName = (platform: string) => PLATFORM_NAMES[platform.toLowerCase()] ?? platform

/**
 * /llms.txt: a plain summary of who BBW Tech is, what it builds, its work and
 * how to reach it, for AI assistants and search tools (the llms.txt
 * convention). Written from the site's own content, so admin saves keep it
 * current. Placeholders ([brackets]) are left out.
 */
async function summary() {
  'use cache'
  cacheTag(CONTENT_TAG)
  cacheLife('days')
  const [{ apps, websites, works, processSteps, companyDetails, socialLinks }, slugs] = await Promise.all([getSiteContent(), getCaseStudySlugs()])
  const lines: string[] = []

  lines.push(`# ${SITE_NAME}`, '')
  lines.push(`> ${HOME_DESCRIPTION}`, '')
  lines.push(
    `${SITE_NAME} (BBW Tech) is the technology arm of BBW Multi-Skills Ltd, a Nigerian company founded by Prosper Matarh (https://prospermatarh.com). It designs, builds and launches digital products for businesses and builds its own products.`,
    '',
  )

  lines.push('## What we build', '')
  for (const service of SERVICES) lines.push(`- ${service.title}: ${service.desc}`)
  lines.push('')

  const pages = new Set(slugs)
  const section = (title: string, projects: typeof apps) => {
    const shown = projects.filter(project => realValue(project.name) && realValue(project.tagline))
    if (!shown.length) return
    lines.push(`## ${title}`, '')
    for (const project of shown) {
      const about = realValue(project.shortDesc) ?? realValue(project.tagline)
      const live = liveSiteUrl(project)
      const parts = [`- ${project.name}: ${about}`]
      if (realValue(project.category)) parts.push(` (${project.category})`)
      if (pages.has(project.id)) parts.push(` Case study: ${SITE_URL}/work/${project.id}`)
      if (live) parts.push(` Live: ${live}`)
      lines.push(parts.join(''))
    }
    lines.push('')
  }
  section('Our products', [...apps, ...websites])
  section('Client work', works)

  lines.push('## How we work', '')
  for (const step of processSteps) lines.push(`${step.num}. ${step.title}: ${step.desc}`)
  lines.push('')

  lines.push('## About', '')
  for (const pillar of COMPANY_PILLARS) lines.push(`- ${pillar.label}: ${pillar.text}`)
  lines.push(`- Tools we use: ${TECHNOLOGIES.filter(tech => tech !== 'And more').join(', ')}`)
  lines.push('')

  const faqs = shownFaqs(companyDetails)
  if (faqs.length) {
    lines.push('## Working with BBW Tech (FAQ)', '')
    for (const faq of faqs) lines.push(`### ${faq.question}`, '', faq.answer, '')
  }

  lines.push('## Contact', '')
  lines.push(`- Website: ${SITE_URL} (Book a Consultation form on every page)`)
  if (realValue(companyDetails.location)) lines.push(`- Based in: ${companyDetails.location}`)
  if (realValue(companyDetails.email)) lines.push(`- Email: ${companyDetails.email}`)
  const whatsapp = whatsappLink(companyDetails.whatsapp)
  if (whatsapp) lines.push(`- WhatsApp: ${whatsapp}`)
  for (const link of socialLinks.filter(link => link.isEnabled && /^https?:\/\//.test(link.url))) lines.push(`- ${platformName(link.platform)}: ${link.url}`)
  lines.push('')

  return lines.join('\n')
}

export async function GET() {
  return new Response(await summary(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
