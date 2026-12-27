import { Reveal } from '@/components/Reveal'
import SectionHeading, { Eyebrow } from '@/components/ui/SectionHeading'
import type { Faq } from '@/lib/data/siteContent'

/**
 * FAQ (Admin → FAQ), before the closing call to action. Native <details>, so
 * it opens without JavaScript and every answer is in the page for search
 * engines. Hidden when there are none.
 */
export default function FaqSection({ faqs }: { faqs: Faq[] }) {
  if (!faqs.length) return null

  return (
    <section id="faq" className="border-t border-bbw-border px-[clamp(20px,5vw,80px)] py-[clamp(80px,10vw,140px)]">
      <div className="mx-auto grid max-w-[1200px] items-start gap-[clamp(40px,6vw,80px)] min-[900px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="min-[900px]:sticky min-[900px]:top-[100px]">
          <Eyebrow>FAQ</Eyebrow>
          <SectionHeading className="max-w-[420px]">Questions,{' '}<em className="text-bbw-accent">answered.</em></SectionHeading>
          <p className="mt-6 max-w-[380px] text-[15px] leading-[1.75] text-bbw-muted">
            Something else on your mind?{' '}
            <a href="#contact" className="text-bbw-accent underline underline-offset-4">Ask us directly</a>.
          </p>
        </div>

        <ul className="border-t border-bbw-border">
          {faqs.map((faq, i) => (
            <li key={faq.question} className="border-b border-bbw-border">
              <Reveal index={i % 4}>
                <details className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-6 text-[17px] leading-snug font-semibold text-bbw-fg min-[640px]:text-[19px] [&::-webkit-details-marker]:hidden">
                    <h3>{faq.question}</h3>
                    <span
                      aria-hidden
                      className="relative mt-1 size-4 shrink-0 text-bbw-accent before:absolute before:top-1/2 before:left-0 before:h-px before:w-full before:bg-current after:absolute after:top-0 after:left-1/2 after:h-full after:w-px after:bg-current after:transition-transform after:duration-300 group-open:after:scale-y-0"
                    />
                  </summary>
                  <p className="max-w-[62ch] pb-7 text-[15px] leading-[1.75] whitespace-pre-line text-bbw-muted">{faq.answer}</p>
                </details>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
