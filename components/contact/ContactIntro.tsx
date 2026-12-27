import { X } from 'lucide-react'

const STEPS = ['Tell us about your business and what you need help with.', 'We reply by email or WhatsApp to arrange a time to talk.', 'We talk it through and suggest what to do next.']

/** Beside the consultation form: what it is and what happens after sending it. */
export function ContactIntro() {
  return (
    <header>
      <p className="font-mono text-[11px] tracking-[0.18em] text-bbw-accent uppercase">Book a consultation</p>
      <h2 id="contact-title" className="mt-3 font-display text-[clamp(34px,4.6vw,60px)] leading-[1.04] font-bold tracking-[-0.03em] text-bbw-fg">
        Let&apos;s talk about <em className="text-bbw-accent">your business.</em>
      </h2>
      <p className="mt-4 max-w-[440px] text-[16px] leading-[1.65] text-bbw-muted">You don&apos;t need a project ready. Tell us what you want to improve, and we&apos;ll help you work out where to start.</p>
      <ol className="mt-8 hidden max-w-[440px] flex-col gap-4 min-[960px]:flex">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-4 border-t border-bbw-border pt-4 text-[14px] leading-[1.6] text-bbw-fg">
            <span className="font-mono text-[12px] leading-[1.85] text-bbw-accent">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </header>
  )
}

export function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" aria-label="Close the consultation form" onClick={onClose} className="fixed top-4 right-4 z-1 grid size-11 cursor-pointer place-items-center rounded-full border border-bbw-border-hi bg-bbw-surface text-bbw-fg transition-colors duration-200 hover:border-bbw-accent min-[640px]:top-6 min-[640px]:right-8">
      <X size={18} aria-hidden="true" />
    </button>
  )
}
