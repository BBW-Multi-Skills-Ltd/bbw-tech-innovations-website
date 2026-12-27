import type { Dispatch, FormEvent, SetStateAction } from 'react'
import type { CompanyDetails, Faq } from '@/lib/data/siteContent'
import { defaultFaqs } from '@/lib/data/siteContent'

interface Props { value: CompanyDetails; setValue: Dispatch<SetStateAction<CompanyDetails>>; onSave: (value: CompanyDetails) => Promise<void>; onSaved: (message: string) => void }

/** Admin → FAQ: the homepage questions and answers (also given to Google and AI tools). Saved inside the company details setting. */
export default function FaqManager({ value, setValue, onSave, onSaved }: Props) {
  const faqs = value.faqs ?? defaultFaqs
  const update = (next: Faq[]) => setValue(current => ({ ...current, faqs: next }))
  const updateFaq = (index: number, change: Partial<Faq>) => update(faqs.map((faq, i) => (i === index ? { ...faq, ...change } : faq)))
  const move = (index: number) => {
    const next = [...faqs]
    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
    update(next)
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const cleaned = faqs.map(faq => ({ question: faq.question.trim(), answer: faq.answer.trim() })).filter(faq => faq.question && faq.answer)
    try { await onSave({ ...value, faqs: cleaned }); setValue(current => ({ ...current, faqs: cleaned })); onSaved('FAQ saved to Supabase.') } catch { onSaved('Could not save the FAQ. Please try again.') }
  }

  return (
    <form onSubmit={submit}>
      <div className="admin-section-heading"><p className="eyebrow">Homepage</p><h2>FAQ</h2><span>Questions clients ask, answered in our words. They show before “Let’s build something worth building.” and are read by Google and AI tools. A question without an answer isn’t shown; remove them all to hide the section.</span></div>
      <div className="admin-arm-list">
        {faqs.map((faq, index) => (
          <fieldset key={index} className="admin-arm-editor">
            <legend>Question {index + 1}</legend>
            <div className="admin-form-grid">
              <label className="col-span-full"><span>Question</span><input value={faq.question} onChange={event => updateFaq(index, { question: event.target.value })} /></label>
              <label className="col-span-full"><span>Answer</span><textarea rows={4} value={faq.answer} onChange={event => updateFaq(index, { answer: event.target.value })} /></label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="admin-secondary-button" disabled={index === 0} aria-label={`Move question ${index + 1} up`} onClick={() => move(index)}>↑</button>
              <button type="button" className="admin-secondary-button" disabled={index === faqs.length - 1} aria-label={`Move question ${index + 1} down`} onClick={() => move(index + 1)}>↓</button>
              <button type="button" className="admin-secondary-button" aria-label={`Remove question ${index + 1}`} onClick={() => update(faqs.filter((_, i) => i !== index))}>Remove</button>
            </div>
          </fieldset>
        ))}
      </div>
      <button type="button" className="admin-secondary-button mt-4" onClick={() => update([...faqs, { question: '', answer: '' }])}>+ Add question</button>
      <div className="admin-inline-save"><button type="submit" className="btn-primary">Save FAQ</button></div>
    </form>
  )
}
