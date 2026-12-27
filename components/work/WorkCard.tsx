import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { CardDeviceFrame, type CardDevice } from '@/components/projects/CardScreen'
import StatusBadge from '@/components/ui/StatusBadge'
import { hasCaseStudy } from '@/lib/case-studies/data'
import { liveSiteUrl } from '@/lib/case-studies/from-project'
import type { Project } from '@/lib/data/projects'
import { getProjectPlatformLabel } from '@/lib/data/projects'
import { projectTypeLabel } from '@/lib/featured-projects'

/**
 * A project in the work section, like the portfolio's WebsiteCard and
 * MobileAppCard: `device` comes from the tab. Websites: the laptop with the
 * website screenshot and "Visit Site". Mobile apps: the phone with the app
 * screenshot and the platforms. A website + app project gets one card in
 * each tab. Without a screenshot, the drawn preview fills the screen.
 * "View case study" opens its page; coming-soon products have none.
 */
export function WorkCard({ project, device }: { project: Project; device: CardDevice }) {
  const hasPage = hasCaseStudy(project)
  const live = hasPage && device === 'desktop' ? liveSiteUrl(project) : null
  const platform = device === 'phone' ? getProjectPlatformLabel(project) : ''

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[10px] border border-bbw-border bg-bbw-surface transition-[border-color,transform] duration-200 hover:-translate-y-1 hover:border-bbw-border-hi">
      <div className="flex min-h-[260px] items-center justify-center border-b border-bbw-border bg-bbw-surface2 px-6 pt-7 pb-6">
        {device === 'phone' ? (
          <CardDeviceFrame project={project} device="phone" width={420} className="w-[150px]" />
        ) : (
          <CardDeviceFrame project={project} device="desktop" width={900} className="w-full max-w-[420px]" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        {/* One line: the name with its badge beside it, the status at the end. On narrow cards the badge drops under the name. */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
            <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-bbw-fg">{project.name}</h3>
            <span className="shrink-0 rounded-full border border-bbw-border-hi px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap text-bbw-fg uppercase">
              {project.isOwn ? 'Our product' : 'Client work'}
            </span>
          </div>
          <span className="flex min-h-7 shrink-0 items-center">
            <StatusBadge status={project.status} />
          </span>
        </div>
        <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-bbw-accent uppercase">
          {projectTypeLabel(project)}
          {platform ? <span className="text-bbw-muted"> · {platform}</span> : null}
        </p>
        <p className="mt-3 flex-1 text-[13px] leading-[1.7] text-bbw-muted">{project.shortDesc}</p>

        {!project.isOwn && project.review?.quote ? (
          <figure className="work-review-preview mt-5">
            <blockquote>“{project.review.quote}”</blockquote>
            <figcaption>
              <strong>{project.review.clientName || 'Client'}</strong>
              {project.review.clientRole ? <span>{project.review.clientRole}</span> : null}
            </figcaption>
          </figure>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {hasPage ? (
            <Link href={`/work/${project.id}`} className="btn-primary min-w-[130px] flex-1 justify-center gap-2 px-4 py-2.5 text-[13px]">
              View case study
              <ArrowRight size={15} aria-hidden="true" />
              <span className="sr-only">: {project.name}</span>
            </Link>
          ) : (
            <span aria-disabled="true" className="btn-ghost min-w-[130px] flex-1 cursor-default justify-center px-4 py-2.5 text-[13px] text-bbw-muted">
              Coming Soon
            </span>
          )}
          {live ? (
            <a href={live} target="_blank" rel="noopener noreferrer" className="btn-ghost justify-center gap-1.5 px-4 py-2.5 text-[13px]">
              Visit Site
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  )
}
