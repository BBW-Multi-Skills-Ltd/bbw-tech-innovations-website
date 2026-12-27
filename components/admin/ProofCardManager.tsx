import type { Dispatch, FormEvent, SetStateAction } from 'react'
import ProjectField from '@/components/admin/ProjectField'
import type { CompanyDetails, ProofCard } from '@/lib/data/siteContent'
import { defaultProofCard, MAX_PROOF_ITEMS } from '@/lib/data/siteContent'

interface Props { value: CompanyDetails; setValue: Dispatch<SetStateAction<CompanyDetails>>; onSave: (value: CompanyDetails) => Promise<void>; onSaved: (message: string) => void }

/** Admin → Homepage card: the proof card beside "We Build Technology…". Saved inside the company details setting. */
export default function ProofCardManager({ value, setValue, onSave, onSaved }: Props) {
  const card = value.proofCard ?? defaultProofCard
  const update = (change: Partial<ProofCard>) => setValue(current => ({ ...current, proofCard: { ...(current.proofCard ?? defaultProofCard), ...change } }))
  const updateItem = (index: number, change: Partial<ProofCard['items'][number]>) => update({ items: card.items.map((item, i) => (i === index ? { ...item, ...change } : item)) })
  const move = (index: number) => {
    const items = [...card.items]
    ;[items[index - 1], items[index]] = [items[index], items[index - 1]]
    update({ items })
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const proofCard: ProofCard = {
      subtitle: card.subtitle.trim(), label: card.label.trim(), quote: card.quote.trim(), quoteBy: card.quoteBy.trim(),
      items: card.items.map(item => ({ title: item.title.trim(), text: item.text.trim() })).filter(item => item.title || item.text),
    }
    try { await onSave({ ...value, proofCard }); onSaved('Homepage card saved to Supabase.') } catch { onSaved('Could not save the homepage card. Please try again.') }
  }

  return (
    <form onSubmit={submit}>
      <div className="admin-section-heading"><p className="eyebrow">Homepage</p><h2>Homepage card</h2><span>The card beside “We Build Technology That Moves Businesses Forward.” Only list work a visitor can check for themselves.</span></div>
      <div className="admin-project-form-grid">
        <ProjectField label="Line under the name"><input value={card.subtitle} onChange={event => update({ subtitle: event.target.value })} /></ProjectField>
        <ProjectField label="Label above the list"><input value={card.label} onChange={event => update({ label: event.target.value })} /></ProjectField>
      </div>
      <div className="admin-arm-list mt-6">
        {card.items.map((item, index) => (
          <fieldset key={index} className="admin-arm-editor">
            <legend>Line {index + 1}</legend>
            <div className="admin-form-grid">
              <label><span>Title</span><input value={item.title} onChange={event => updateItem(index, { title: event.target.value })} /></label>
              <label><span>Text</span><input value={item.text} onChange={event => updateItem(index, { text: event.target.value })} /></label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="admin-secondary-button" disabled={index === 0} aria-label={`Move line ${index + 1} up`} onClick={() => move(index)}>↑</button>
              <button type="button" className="admin-secondary-button" disabled={index === card.items.length - 1} aria-label={`Move line ${index + 1} down`} onClick={() => move(index + 1)}>↓</button>
              <button type="button" className="admin-secondary-button" aria-label={`Remove line ${index + 1}`} onClick={() => update({ items: card.items.filter((_, i) => i !== index) })}>Remove</button>
            </div>
          </fieldset>
        ))}
      </div>
      <button type="button" className="admin-secondary-button mt-4" disabled={card.items.length >= MAX_PROOF_ITEMS} onClick={() => update({ items: [...card.items, { title: '', text: '' }] })}>+ Add line</button>
      <p className="mt-3 text-[12px] text-bbw-muted">A project’s name in a title links to its case study by itself. Up to {MAX_PROOF_ITEMS} lines.</p>
      <div className="admin-project-form-grid mt-6">
        <ProjectField label="Client quote (optional)" full><textarea rows={3} value={card.quote} onChange={event => update({ quote: event.target.value })} /><small>The client’s own words. Leave empty to show no quote.</small></ProjectField>
        <ProjectField label="Who said it"><input value={card.quoteBy} onChange={event => update({ quoteBy: event.target.value })} placeholder="Name, role, business" /></ProjectField>
      </div>
      <div className="admin-inline-save"><button type="submit" className="btn-primary">Save homepage card</button></div>
    </form>
  )
}
