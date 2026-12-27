import type { Metadata } from 'next'
import Link from 'next/link'
import { shareMeta } from '@/lib/seo'
import { getSiteContent } from '@/lib/site-content'

const description = 'How BBW Tech Innovations collects, uses and protects your information, and the cookies this website uses.'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description,
  alternates: { canonical: '/privacy' },
  // Sends the homepage share image again: a page that sets openGraph would otherwise have none.
  ...shareMeta('/privacy', 'Privacy Policy | BBW Tech Innovations', description),
}

export default async function PrivacyPolicyPage() {
  const { privacyPolicy: policy } = await getSiteContent()

  return (
    <main className="legal-page">
      <article className="legal-content">
        <Link href="/" className="legal-back">← Return to site</Link>
        <p className="eyebrow">Legal</p>
        <h1>Privacy Policy</h1>
        <p className="legal-intro">{policy.introduction}</p>
        <p className="legal-date">Last updated: {policy.lastUpdated}</p>
        {policy.sections.map(section => <section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
      </article>
    </main>
  )
}
