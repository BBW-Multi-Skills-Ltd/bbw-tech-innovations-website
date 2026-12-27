/**
 * Shown in the form when our side can't take the request (database and email
 * down). It never says "received": it hands the same answers to WhatsApp or
 * the visitor's own email, so the request still reaches us.
 */
export default function ContactOutage({ whatsapp, email, summary }: { whatsapp: string | null; email: string; summary: string }) {
  const mail = `mailto:${email}?subject=${encodeURIComponent('Consultation request')}&body=${encodeURIComponent(summary)}`
  return (
    <div role="alert" className="mt-6 rounded-md border border-bbw-accent/40 bg-bbw-accent/10 p-5">
      <p className="text-[15px] font-semibold">We&apos;re doing some maintenance</p>
      <p className="mt-2 text-[14px] leading-relaxed text-bbw-fg">
        Your request has not been sent yet, but you don&apos;t have to wait or type it again. {whatsapp ? 'Send it to us on WhatsApp or by email' : 'Send it to us by email'} and we&apos;ll reply there.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primary justify-center px-5 py-3 text-[14px]">Send on WhatsApp</a>}
        <a href={mail} className="inline-flex items-center justify-center rounded-md border border-bbw-accent/50 px-5 py-3 text-[14px] font-semibold text-bbw-fg">Send by email</a>
      </div>
    </div>
  )
}
