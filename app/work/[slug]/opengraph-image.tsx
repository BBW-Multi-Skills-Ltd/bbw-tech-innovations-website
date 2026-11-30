import { notFound } from 'next/navigation'
import { getCaseStudy, getCaseStudySlugs } from '@/lib/case-studies/data'
import { shownText } from '@/lib/case-studies/text'
import { OG_SIZE, ogImage } from '@/lib/og'

export const alt = 'A case study by BBW Tech Innovations'
export const size = OG_SIZE
export const contentType = 'image/png'

export async function generateStaticParams() {
  return (await getCaseStudySlugs()).map(slug => ({ slug }))
}

/** A case study's share image: the project's name and tagline, with its logo (on its accent colour) or card image. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const study = await getCaseStudy(slug)
  if (!study) notFound()
  const { project } = study
  return ogImage({
    label: `Case study · ${project.isOwn ? 'Our product' : 'Client work'}`,
    title: project.name,
    line: shownText(project.tagline) ?? shownText(project.shortDesc) ?? undefined,
    footer: `/work/${slug}`,
    media: { logoUrl: project.logoUrl, cardImageUrl: project.cardImageUrl, accentColor: project.accentColor },
  })
}
