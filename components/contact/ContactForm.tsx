import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { startProject, type StartProjectField } from '@/app/actions/start-project'
import { CloseButton, ContactIntro } from '@/components/contact/ContactIntro'
import ContactOutage from '@/components/contact/ContactOutage'
import ContactSuccess from '@/components/contact/ContactSuccess'
import { BudgetField, PhoneField, ProjectMessageField, SelectField, TextField } from '@/components/contact/StartProjectFields'
import { useDialogFocus } from '@/components/ui/useDialogFocus'
import { optionLabel, type IntakeOptions } from '@/lib/bbwflow/options'
import { budgetOptions, currencyFor, type Currency } from '@/lib/budgets'
import { DEFAULT_COUNTRY } from '@/lib/data/countries'
import { track } from '@/lib/analytics'
import { toInternational } from '@/lib/phone'
import { whatsappLink } from '@/lib/whatsapp'

/** Where a visitor can still reach us when the form can't send. */
export type ContactDetails = { whatsapp?: string; email: string }

interface ContactFormProps { open: boolean; onClose: () => void; options: IntakeOptions; contact: ContactDetails }

type Values = Record<StartProjectField, string>
type Errors = Partial<Record<StartProjectField, string>>
type Sent = { briefUrl: string | null; emailed: boolean; delayed?: boolean }

const empty: Values = { name: '', businessName: '', email: '', whatsapp: '', projectType: '', budget: '', message: '' }
const CONTACT_MISSING = 'Add an email address or a WhatsApp number.'
const NOT_REACHED = 'We could not send your request. Check your internet connection and try again.'
const PHONE_WRONG = 'Check this number and its country code.'
const SLIDE_MS = 320
const LIMITED = 'Too many enquiries from this device. Please try again in a few minutes.'

/**
 * "Book a Consultation": a full-width drawer that slides in from the right with
 * a short form that goes to BBWFlow (the server action
 * falls back to our enquiries inbox). One idempotency key per submission,
 * kept while the visitor retries the same answers and replaced as soon as
 * they change anything, so a retry never creates a second lead.
 */
export default function ContactForm({ open, onClose, options, contact }: ContactFormProps) {
  const [values, setValues] = useState<Values>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  // Our side is down: the form offers WhatsApp and email with the same answers.
  const [outage, setOutage] = useState(false)
  const [sent, setSent] = useState<Sent | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [trap, setTrap] = useState('')
  const [country, setCountry] = useState(DEFAULT_COUNTRY)
  const [currency, setCurrency] = useState<Currency>(currencyFor(DEFAULT_COUNTRY))
  // Once the visitor picks a currency or a range, the country no longer changes it.
  const currencyChosen = useRef(false)
  const [closing, setClosing] = useState(false)
  const submissionKey = useRef<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocus(dialogRef, open)

  // Slides out, then unmounts (HomeShell), which clears the form.
  const handleClose = useCallback(() => setClosing(true), [])
  useEffect(() => {
    if (!closing) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onClose, still ? 0 : SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [closing, onClose])

  // BBWFlow's "other" also covers visitors who don't know what they need yet (same value, friendlier words).
  const needs = useMemo(() => options.projectTypes.map(option => (option.value === 'other' ? { ...option, label: 'Not sure yet / something else' } : option)), [options.projectTypes])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape' && open) handleClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [handleClose, open])

  if (!open) return null

  const update = (field: StartProjectField) => (value: string) => {
    setValues(current => ({ ...current, [field]: value }))
    // Changed answers are a new submission.
    submissionKey.current = null
    setErrors(current => {
      if (!current[field] && !((field === 'email' || field === 'whatsapp') && current.email === CONTACT_MISSING)) return current
      const next = { ...current, [field]: undefined }
      if ((field === 'email' || field === 'whatsapp') && current.email === CONTACT_MISSING) { next.email = undefined; next.whatsapp = undefined }
      return next
    })
    setFormError('')
    setOutage(false)
  }

  const changeCurrency = (next: Currency) => {
    currencyChosen.current = true
    setCurrency(next)
    update('budget')('')
  }

  const changeCountry = (code: string) => {
    setCountry(code)
    update('whatsapp')(values.whatsapp)
    if (!currencyChosen.current && !values.budget) setCurrency(currencyFor(code))
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return
    if (!values.email.trim() && !values.whatsapp.trim()) {
      setErrors(current => ({ ...current, email: CONTACT_MISSING, whatsapp: CONTACT_MISSING }))
      return
    }
    const whatsapp = values.whatsapp.trim() ? toInternational(values.whatsapp, country) : ''
    if (whatsapp === null) {
      setErrors(current => ({ ...current, whatsapp: PHONE_WRONG }))
      document.getElementById('contact-whatsapp')?.focus()
      return
    }
    submissionKey.current ??= crypto.randomUUID()
    setIsSubmitting(true); setFormError(''); setOutage(false)
    try {
      const result = await startProject({ ...values, whatsapp, website: trap, idempotencyKey: submissionKey.current, pageUrl: window.location.href })
      if (result.status === 'sent') {
        setSent({ briefUrl: result.briefUrl, emailed: result.emailed, delayed: result.delayed })
        // A consultation request is a lead (GA4's recommended event; only sent when analytics is allowed).
        track('generate_lead', { form: 'consultation' })
      }
      else if (result.status === 'invalid') {
        setErrors(result.contactMissing ? { ...result.fieldErrors, email: CONTACT_MISSING, whatsapp: CONTACT_MISSING } : result.fieldErrors)
      } else if (result.status === 'limited') setFormError(LIMITED)
      else setOutage(true)
    } catch {
      setFormError(NOT_REACHED)
    } finally {
      setIsSubmitting(false)
    }
  }

  const budgets = budgetOptions(currency, options.budgets)
  // The same answers, ready to send another way (short enough for a link).
  const summary = outage ? [
    "Hello BBW Tech, I'd like to book a consultation.",
    '',
    `Name: ${values.name}`,
    values.businessName ? `Business: ${values.businessName}` : null,
    values.email ? `Email: ${values.email}` : null,
    values.whatsapp ? `WhatsApp: ${toInternational(values.whatsapp, country) ?? values.whatsapp}` : null,
    `I need: ${optionLabel(needs, values.projectType)}`,
    `Budget: ${optionLabel(budgets, values.budget)}`,
    '',
    values.message,
  ].filter(line => line !== null).join('\n').slice(0, 1800) : ''

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-title"
      data-lenis-prevent
      className={`contact-drawer fixed inset-0 z-500 overflow-y-auto overscroll-contain bg-bbw-bg text-bbw-fg outline-none ${closing ? 'is-closing' : ''}`}
    >
      <CloseButton onClose={handleClose} />
      <div className="mx-auto grid min-h-full w-full max-w-[1200px] content-start gap-10 px-5 pt-20 pb-12 min-[640px]:px-10 min-[960px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[960px]:content-center min-[960px]:gap-20">
        <ContactIntro />
        {sent ? <ContactSuccess briefUrl={sent.briefUrl} emailed={sent.emailed} delayed={sent.delayed} /> : (
          <form onSubmit={submit}>
            <div className="grid gap-x-8 gap-y-5 min-[640px]:grid-cols-2">
              <TextField name="name" label="Full Name" value={values.name} onChange={update('name')} error={errors.name} placeholder="Your full name" autoComplete="name" required minLength={2} maxLength={120} />
              <TextField name="businessName" label="Business Name (optional)" value={values.businessName} onChange={update('businessName')} error={errors.businessName} autoComplete="organization" maxLength={160} />
              <TextField name="email" label="Email Address" type="email" value={values.email} onChange={update('email')} error={errors.email} placeholder="your@email.com" autoComplete="email" maxLength={320} />
              <PhoneField country={country} onCountryChange={changeCountry} value={values.whatsapp} onChange={update('whatsapp')} error={errors.whatsapp} />
            </div>
            <p className="mt-3 text-[12px] text-bbw-muted">Give us an email address or a WhatsApp number (at least one).</p>
            <div className="mt-6 mb-7 grid gap-x-8 gap-y-5 min-[640px]:grid-cols-2">
              <SelectField name="projectType" label="What do you need?" value={values.projectType} onChange={update('projectType')} options={needs} error={errors.projectType} />
              <BudgetField currency={currency} onCurrencyChange={changeCurrency} value={values.budget} onChange={update('budget')} options={budgets} error={errors.budget} />
            </div>
            <ProjectMessageField value={values.message} onChange={update('message')} error={errors.message} />
            {/* Spam trap: hidden from people and screen readers; bots fill it in. */}
            <div aria-hidden="true" style={{ position: 'absolute', left: -10000, width: 1, height: 1, overflow: 'hidden' }}>
              <label>Website<input name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={event => setTrap(event.target.value)} /></label>
            </div>
            {formError && <p role="alert" className="mt-5 text-[13px] text-[#ef4444]">{formError}</p>}
            {outage && <ContactOutage whatsapp={whatsappLink(contact.whatsapp, summary)} email={contact.email} summary={summary} />}
            <button type="submit" disabled={isSubmitting} className="mt-6 w-full cursor-pointer rounded-md border-0 bg-bbw-accent p-[15px] text-[15px] font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50">
              {isSubmitting ? 'Sending…' : outage ? 'Try sending again' : 'Request a Consultation →'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
