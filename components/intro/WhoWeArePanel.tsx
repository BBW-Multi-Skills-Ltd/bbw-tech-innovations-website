import { Check } from 'lucide-react'
import Link from 'next/link'
import BrandLogo from '@/components/ui/BrandLogo'
import { hasCaseStudy } from '@/lib/case-studies/data-rules'
import type { Project } from '@/lib/data/projects'
import type { ProofCard } from '@/lib/data/siteContent'
import { IntroPanel } from './IntroSlider'

/**
 * Panel 1: Who we are. The former hero's headline and paragraph, beside a
 * proof card: live work a visitor can check, each project linking to its case
 * study, and an optional client quote (admin: Homepage card).
 */
export function WhoWeArePanel({ card, projects }: { card: ProofCard; projects: Project[] }) {
  return (
    <IntroPanel label="1 of 3: Who we are">
      <div className="flex flex-col gap-10 stick:gap-5 min-[960px]:flex-row min-[960px]:items-center min-[960px]:gap-16">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-bbw-border px-3.5 py-[5px] font-mono text-[11px] tracking-[0.14em] text-bbw-muted">
            <span className="inline-block h-1.5 w-1.5 animate-[dot-pulse_2.2s_ease-in-out_infinite] rounded-full bg-bbw-accent" />
            Who we are
          </div>
          <h2 className="mt-7 font-display text-[clamp(36px,5.4vw,46px)] leading-[1.04] font-bold tracking-[-0.035em] text-bbw-fg stick:mt-4 stick:text-[clamp(28px,4.4dvh,40px)] min-[960px]:text-[clamp(44px,7.6svh,76px)] short:mt-5">
            We Build Technology That Moves Businesses <em className="text-bbw-accent">Forward.</em>
          </h2>
          <p className="mt-6 max-w-[560px] text-[clamp(16px,2vw,18px)] leading-[1.7] text-bbw-muted stick:mt-3 stick:text-[14px] stick:leading-[1.6] short:mt-4 short:text-[16px]">
            BBW Tech Innovations designs and develops websites, applications, SaaS products, and intelligent digital systems for businesses ready to grow.
          </p>
          <p className="mt-8 font-mono text-[10px] tracking-[0.18em] text-bbw-muted uppercase stick:hidden short:hidden">Built by Will. Powered by Skills.</p>
        </div>

        <CompanyCard card={card} projects={projects.filter(hasCaseStudy)} />
      </div>
    </IntroPanel>
  )
}

/** A title with every project name in it linked to that project's case study. */
function LinkedTitle({ title, projects }: { title: string; projects: Project[] }) {
  const names = projects.map(project => project.name).filter(Boolean).sort((a, b) => b.length - a.length)
  if (!names.length) return title
  const pattern = new RegExp(`(${names.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`)
  return title.split(pattern).map((part, i) => {
    const project = projects.find(item => item.name === part)
    return project ? (
      <Link key={i} href={`/work/${project.id}`} className="text-inherit underline decoration-bbw-border-hi underline-offset-4 transition-colors duration-200 hover:text-bbw-accent hover:decoration-bbw-accent">
        {part}
      </Link>
    ) : part
  })
}

function CompanyCard({ card, projects }: { card: ProofCard; projects: Project[] }) {
  return (
    <div className="w-full shrink-0 rounded-[10px] border border-bbw-border bg-bbw-surface p-6 stick:p-4 min-[960px]:w-[440px] min-[960px]:p-7 short:p-5">
      <div className="flex items-center gap-3">
        <BrandLogo width={48} height={34} />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-bbw-fg">BBW Tech Innovations</p>
          {card.subtitle ? <p className="text-[12px] leading-snug text-bbw-muted">{card.subtitle}</p> : null}
        </div>
      </div>

      {card.label ? <p className="mt-6 font-mono text-[10px] tracking-[0.15em] text-bbw-accent uppercase stick:mt-3 short:mt-4">{card.label}</p> : null}
      <ul className="mt-2 divide-y divide-bbw-border stick:mt-1">
        {card.items.map((item, i) => (
          <li key={i} className="flex items-start gap-3 py-3.5 stick:py-2 short:py-2.5">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-bbw-accent-dim text-bbw-accent">
              <Check size={12} strokeWidth={3} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] leading-snug font-semibold text-bbw-fg">
                <LinkedTitle title={item.title} projects={projects} />
              </span>
              {item.text ? <span className="mt-0.5 block text-[13px] leading-snug text-bbw-muted">{item.text}</span> : null}
            </span>
          </li>
        ))}
      </ul>

      {card.quote ? (
        <figure className="mt-3 border-t border-bbw-border pt-4 stick:mt-1 stick:pt-3">
          <blockquote className="line-clamp-4 text-[13px] leading-[1.6] text-bbw-fg italic stick:line-clamp-2">“{card.quote}”</blockquote>
          {card.quoteBy ? <figcaption className="mt-2 text-[12px] text-bbw-muted">{card.quoteBy}</figcaption> : null}
        </figure>
      ) : null}
    </div>
  )
}
