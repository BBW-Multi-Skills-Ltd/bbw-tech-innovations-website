import { projectsFromRows, type ProjectRow, type ReviewRow } from '@/lib/cms/contentRepository'
import { packageFromRow, type PackageRow } from '@/lib/cms/packagesRepository'
import type { Block } from '@/lib/case-studies/types'
import type { ProcessStep } from '@/lib/content/process'
import saved from '@/lib/data/snapshot.json'
import type { CompanyDetails, PrivacyPolicyContent } from '@/lib/data/siteContent'

/**
 * The last saved copy of the public content, shown when Supabase is paused or
 * can't be reached. Written by scripts/snapshot-content.mjs before every
 * build; never edit the JSON by hand. Server only (it's large).
 */
type Snapshot = {
  projects: ProjectRow[]
  reviews: ReviewRow[]
  blocks: { id: string; project_id: string; block_type: string; section_label: string | null; data: unknown }[]
  marquee: { label: string }[]
  social: { id: string; platform: string; url: string; is_enabled: boolean }[]
  settings: { process_steps?: ProcessStep[]; technologies?: string[]; privacy_policy?: PrivacyPolicyContent; company_details?: CompanyDetails }
  packages: PackageRow[]
}
const snapshot = saved as unknown as Snapshot

export const snapshotSettings = snapshot.settings
export const snapshotProjects = () => projectsFromRows(snapshot.projects, snapshot.reviews)
export const snapshotPackages = () => snapshot.packages.map(packageFromRow)
export const snapshotMarquee = () => snapshot.marquee.map(item => item.label)
export const snapshotSocialLinks = () => snapshot.social.map(link => ({ id: link.id, platform: link.platform, url: link.url, isEnabled: link.is_enabled }))
export const snapshotBlocks = (projectId: string) =>
  snapshot.blocks
    .filter(row => row.project_id === projectId)
    .map(row => ({ id: row.id, type: row.block_type, sectionLabel: row.section_label, data: row.data }) as Block)
