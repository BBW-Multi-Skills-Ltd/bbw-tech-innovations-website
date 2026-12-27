import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { CaseStudyArticle } from '@/components/case-study/CaseStudyArticle'
import HomeShell from '@/components/home/HomeShell'
import { adminTapCount } from '@/lib/data/siteContent'
import { getIntakeOptions } from '@/lib/bbwflow/intake'
import { getCaseStudy, getCaseStudySlugs } from '@/lib/case-studies/data'
import { shownText } from '@/lib/case-studies/text'
import { getSiteContent } from '@/lib/site-content'
import { caseStudyJsonLd, jsonLdHtml, SITE_NAME } from '@/lib/seo'

// Unknown slugs wait for the full render, so notFound() sends a real 404.
export const ensureStatic = 'navigation'

export async function generateStaticParams() {
  return (await getCaseStudySlugs()).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const study = await getCaseStudy(slug)
  if (!study) return {}
  const { project } = study
  const description = shownText(project.shortDesc) ?? shownText(project.tagline) ?? undefined
  // "Prezpa · Case study | BBW Tech Innovations": says what the page is in search results.
  const title = `${project.name} · Case study`
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    // The share image is this page's own (opengraph-image.tsx beside it).
    openGraph: { type: 'article', url: `/work/${slug}`, siteName: SITE_NAME, locale: 'en_NG', title: `${title} | ${SITE_NAME}`, description },
    twitter: { card: 'summary_large_image', title: `${title} | ${SITE_NAME}`, description },
  }
}

export default async function CaseStudyPage({ params }: PageProps<'/work/[slug]'>) {
  const [intakeOptions, { companyDetails }] = await Promise.all([getIntakeOptions(), getSiteContent()])
  return (
    <HomeShell intakeOptions={intakeOptions} contact={{ whatsapp: companyDetails.whatsapp, email: companyDetails.email }} adminTapCount={adminTapCount(companyDetails)}>
      <main>
        {/* The slug is read inside Suspense, so a click shows the page frame at once. */}
        <Suspense fallback={<CaseStudySkeleton />}>
          <CaseStudy params={params} />
        </Suspense>
      </main>
    </HomeShell>
  )
}

function CaseStudySkeleton() {
  return (
    <div aria-busy="true" className="container-site pt-36 pb-24">
      <span className="sr-only">Loading the case study…</span>
      <div className="h-3 w-40 animate-pulse rounded bg-bbw-surface2" />
      <div className="mt-6 h-[clamp(52px,7.4vw,104px)] w-[min(520px,80%)] animate-pulse rounded-2xl bg-bbw-surface2" />
      <div className="mt-8 h-6 w-[min(640px,90%)] animate-pulse rounded bg-bbw-surface2" />
      <div className="mt-12 h-40 animate-pulse rounded-[10px] bg-bbw-surface2" />
    </div>
  )
}

async function CaseStudy({ params }: { params: PageProps<'/work/[slug]'>['params'] }) {
  const { slug } = await params
  const study = await getCaseStudy(slug)
  if (!study) notFound()
  const description = shownText(study.project.shortDesc) ?? shownText(study.project.tagline) ?? undefined
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(caseStudyJsonLd(study.project, description)) }} />
      <CaseStudyArticle project={study.project} blocks={study.blocks} next={study.next} />
    </>
  )
}
