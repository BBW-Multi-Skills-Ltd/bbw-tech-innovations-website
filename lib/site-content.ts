import { cacheLife, cacheTag } from 'next/cache'
import { fetchCompanyDetails, fetchMarqueeItems, fetchPrivacyPolicy, fetchProcessSteps, fetchProjects, fetchSocialLinks, fetchTechnologies } from '@/lib/cms/contentRepository'
import { snapshotMarquee, snapshotPackages, snapshotProjects, snapshotSettings, snapshotSocialLinks } from '@/lib/content-snapshot'
import type { Project } from '@/lib/data/projects'
import { defaultCompanyDetails, defaultPrivacyPolicy, defaultProcessSteps, defaultTechnologies } from '@/lib/data/siteContent'
import { publicSupabase } from '@/lib/supabase/public'
import { fetchPackages } from '@/lib/cms/packagesRepository'

/** Cache tag for all public content. The admin refreshes it after every save. */
export const CONTENT_TAG = 'content'

/** Projects by where the site lists them. */
const byKind = (projects: Project[]) => ({
  apps: projects.filter(project => project.isOwn && project.type === 'app'),
  websites: projects.filter(project => project.isOwn && project.type === 'website'),
  works: projects.filter(project => !project.isOwn),
})

/** The last saved copy of the real content (lib/content-snapshot.ts), used when Supabase is paused or can't be reached. */
function bundledContent() {
  return {
    ...byKind(snapshotProjects()),
    marqueeItems: snapshotMarquee(),
    socialLinks: snapshotSocialLinks(),
    processSteps: snapshotSettings.process_steps ?? defaultProcessSteps,
    technologies: snapshotSettings.technologies ?? defaultTechnologies,
    privacyPolicy: snapshotSettings.privacy_policy ?? defaultPrivacyPolicy,
    companyDetails: snapshotSettings.company_details ?? defaultCompanyDetails,
    packages: snapshotPackages(),
  }
}

export type SiteContent = ReturnType<typeof bundledContent>

/**
 * Everything the public pages show, read on the server. Same rules as the old
 * browser loader: empty lists keep the bundled defaults, and any error keeps
 * all of them.
 */
export async function getSiteContent(): Promise<SiteContent> {
  'use cache'
  cacheTag(CONTENT_TAG)
  cacheLife('minutes')

  const content = bundledContent()
  const db = publicSupabase()
  if (!db) return content
  try {
    const [projects, marquee, social, process, technologies, privacy, company] = await Promise.all([
      fetchProjects(true, db), fetchMarqueeItems(db), fetchSocialLinks(true, db),
      fetchProcessSteps(defaultProcessSteps, db), fetchTechnologies(defaultTechnologies, db),
      fetchPrivacyPolicy(defaultPrivacyPolicy, db), fetchCompanyDetails(defaultCompanyDetails, db),
    ])
    if (projects.length) Object.assign(content, byKind(projects))
    if (marquee.length) content.marqueeItems = marquee
    if (social.length) content.socialLinks = social
    content.processSteps = process
    content.technologies = technologies
    content.privacyPolicy = privacy
    content.companyDetails = company
    // Packages on their own: if their table can't be read, the rest of the site still loads.
    content.packages = await fetchPackages(db).catch(() => content.packages)
    return content
  } catch {
    // Keep the defaults (refreshed every minute or so, until Supabase answers again).
    cacheLife('minutes')
    return bundledContent()
  }
}
