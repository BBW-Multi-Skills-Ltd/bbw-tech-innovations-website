import { Check, MessageCircle } from 'lucide-react'
import { ConsultationButton } from '@/components/home/SiteActions'
import { Reveal } from '@/components/Reveal'
import SectionHeading, { Eyebrow } from '@/components/ui/SectionHeading'
import type { ServicePackage } from '@/lib/data/packages'
import { externalUrl } from '@/lib/urls'
import { packageMessage, whatsappLink } from '@/lib/whatsapp'

const button = 'btn-primary mt-8 w-full justify-center gap-2 px-5 py-3 text-[14px]'

/**
 * A package's button. A link set in the admin wins; otherwise WhatsApp with a
 * message naming the package; without a WhatsApp number, the consultation
 * form.
 */
function PackageButton({ pkg, whatsapp }: { pkg: ServicePackage; whatsapp?: string }) {
  const link = pkg.buttonLink.trim()
  if (link) {
    const href = link.startsWith('/') || link.startsWith('#') || /^(mailto|tel):/i.test(link) ? link : externalUrl(link)
    const external = /^https?:\/\//i.test(href)
    return (
      <a href={href} className={button} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {pkg.buttonText || 'Book a Consultation'}
      </a>
    )
  }
  const chat = whatsappLink(whatsapp, packageMessage(pkg.name))
  if (chat) {
    return (
      <a href={chat} target="_blank" rel="noopener noreferrer" className={button}>
        <MessageCircle size={16} aria-hidden="true" />
        {pkg.buttonText || 'Chat on WhatsApp'}
        <span className="sr-only"> about the {pkg.name} package</span>
      </a>
    )
  }
  return <ConsultationButton className={button}>{pkg.buttonText || 'Book a Consultation'}</ConsultationButton>
}

/**
 * Packages (Admin → Packages): name, price, short description, what's
 * included and a contact button each. Shown only when at least one package is
 * visible; nothing is bundled, so no prices are ever made up here.
 */
export default function PackagesSection({ packages, whatsapp }: { packages: ServicePackage[]; whatsapp?: string }) {
  if (!packages.length) return null
  return (
    <section id="packages" aria-labelledby="packages-title" className="scroll-mt-20 border-t border-bbw-border px-[clamp(20px,5vw,80px)] py-[clamp(80px,10vw,140px)]">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-14">
          <Eyebrow>Packages</Eyebrow>
          <SectionHeading className="max-w-[560px]">
            <span id="packages-title">Pick a starting point.</span>
          </SectionHeading>
          <p className="mt-5 max-w-[520px] text-[15px] leading-[1.7] text-bbw-muted">Every project is different. Start from a package and we&apos;ll shape the details with you.</p>
        </div>
        <ul className="grid gap-6 min-[768px]:grid-cols-2 min-[1100px]:grid-cols-3">
          {packages.map((pkg, i) => (
            <Reveal as="li" key={pkg.id} index={i % 3}>
              <article className="flex h-full flex-col rounded-[10px] border border-bbw-border bg-bbw-surface p-7 transition-[border-color] duration-200 hover:border-bbw-border-hi">
                <h3 className="font-display text-[26px] leading-tight font-bold tracking-[-0.02em] text-bbw-fg">{pkg.name}</h3>
                {pkg.price ? <p className="mt-3 text-[18px] font-semibold tracking-[-0.01em] text-bbw-accent">{pkg.price}</p> : null}
                {pkg.description ? <p className="mt-4 text-[14px] leading-[1.7] text-bbw-muted">{pkg.description}</p> : null}
                {pkg.items.length ? (
                  <ul className="mt-6 flex flex-col gap-3 border-t border-bbw-border pt-6">
                    {pkg.items.map(item => (
                      <li key={item} className="flex gap-3 text-[14px] leading-[1.55] text-bbw-fg">
                        <Check size={16} className="mt-[3px] shrink-0 text-bbw-accent" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-auto">
                  <PackageButton pkg={pkg} whatsapp={whatsapp} />
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
