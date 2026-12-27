'use client'

import { useCallback, useEffect, useState } from 'react'
import ProjectField from '@/components/admin/ProjectField'
import { deletePackage, fetchPackages, reorderPackages, savePackage, setPackagePublished } from '@/lib/cms/packagesRepository'
import { refreshPublicPages } from '@/lib/cms/refresh-public'
import type { ServicePackage } from '@/lib/data/packages'

const blank = (): ServicePackage => ({ id: '', name: '', description: '', items: [], price: '', buttonText: '', buttonLink: '', isPublished: false })
const message = (error: unknown, fallback: string) => (error instanceof Error && error.message ? `${fallback} ${error.message}` : fallback)

/**
 * Admin → Packages: add, edit, delete, reorder and show/hide the homepage's
 * packages. New packages start hidden; the homepage shows the Packages
 * section only while at least one is visible.
 */
export default function PackagesManager({ onSaved }: { onSaved: (message: string) => void }) {
  const [packages, setPackages] = useState<ServicePackage[] | null>(null)
  const [editing, setEditing] = useState<ServicePackage | null>(null)
  const [itemsText, setItemsText] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState('')

  const load = useCallback(async () => {
    try { setPackages(await fetchPackages()); setLoadError('') }
    catch (error) { setLoadError(message(error, 'Could not load packages.')) }
  }, [])
  useEffect(() => { const t = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(t) }, [load])

  const run = async (task: () => Promise<void>, done: string, failed: string) => {
    setBusy(true)
    try { await task(); await refreshPublicPages(); onSaved(done) }
    catch (error) { onSaved(message(error, failed)) }
    finally { setBusy(false) }
  }

  const open = (pkg: ServicePackage) => { setEditing(pkg); setItemsText(pkg.items.join('\n')) }
  const list = packages ?? []

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!editing) return
    const pkg = { ...editing, items: itemsText.split('\n').map(item => item.trim()).filter(Boolean) }
    const order = pkg.id ? Math.max(list.findIndex(item => item.id === pkg.id), 0) + 1 : list.length + 1
    void run(async () => {
      const saved = await savePackage(pkg, order)
      setPackages(current => (current?.some(item => item.id === saved.id) ? current.map(item => (item.id === saved.id ? saved : item)) : [...(current ?? []), saved]))
      setEditing(null)
    }, 'Package saved.', 'Could not save the package.')
  }

  const move = (index: number, by: -1 | 1) => {
    const next = [...list]
    ;[next[index], next[index + by]] = [next[index + by], next[index]]
    const before = packages
    setPackages(next)
    void run(async () => {
      try { await reorderPackages(next.map(item => item.id)) } catch (error) { setPackages(before); throw error }
    }, 'Order saved.', 'Could not save the order.')
  }

  const toggle = (pkg: ServicePackage) => void run(async () => {
    await setPackagePublished(pkg.id, !pkg.isPublished)
    setPackages(current => current?.map(item => (item.id === pkg.id ? { ...item, isPublished: !pkg.isPublished } : item)) ?? null)
  }, pkg.isPublished ? 'Package hidden from the website.' : 'Package shown on the website.', 'Could not change that.')

  const remove = (pkg: ServicePackage) => {
    if (!window.confirm(`Delete the “${pkg.name}” package? This can’t be undone.`)) return
    void run(async () => {
      await deletePackage(pkg.id)
      setPackages(current => current?.filter(item => item.id !== pkg.id) ?? null)
      if (editing?.id === pkg.id) setEditing(null)
    }, 'Package deleted.', 'Could not delete the package.')
  }

  const visible = list.filter(pkg => pkg.isPublished).length
  const form = editing ? (
    <form className="admin-project-form" onSubmit={submit}>
      <h3>{editing.id ? `Edit: ${editing.name}` : 'Add a package'}</h3>
      <div className="admin-project-form-grid">
        <ProjectField label="Package name"><input required value={editing.name} onChange={event => setEditing({ ...editing, name: event.target.value })} /></ProjectField>
        <ProjectField label="Price"><input value={editing.price} onChange={event => setEditing({ ...editing, price: event.target.value })} placeholder="e.g. From ₦…" /><small>Shown as typed. Leave empty to show no price.</small></ProjectField>
        <ProjectField label="Short description" full><textarea rows={3} value={editing.description} onChange={event => setEditing({ ...editing, description: event.target.value })} /></ProjectField>
        <ProjectField label="What's included (one per line)" full><textarea rows={6} value={itemsText} onChange={event => setItemsText(event.target.value)} /></ProjectField>
        <ProjectField label="Button text (optional)"><input value={editing.buttonText} onChange={event => setEditing({ ...editing, buttonText: event.target.value })} placeholder="Chat on WhatsApp" /><small>Empty: “Chat on WhatsApp” (or “Book a Consultation” when no WhatsApp number is set).</small></ProjectField>
        <ProjectField label="Button link (optional)"><input value={editing.buttonLink} onChange={event => setEditing({ ...editing, buttonLink: event.target.value })} placeholder="https://…" /><small>Empty: opens WhatsApp with “Hello BBW Tech, I’m interested in the {editing.name || '[package name]'} package.”</small></ProjectField>
        <ProjectField label="On the website"><div className="admin-featured-toggle"><input type="checkbox" checked={editing.isPublished} onChange={event => setEditing({ ...editing, isPublished: event.target.checked })} /> Show this package on the homepage</div></ProjectField>
      </div>
      <div className="admin-project-form-actions"><button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className="admin-secondary-button" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>
  ) : null

  return (
    <section>
      <div className="admin-section-heading">
        <p className="eyebrow">Homepage</p>
        <h2>Packages</h2>
        <span>Your packages and prices, shown on the homepage after Our Work. The section stays hidden until at least one package is shown ({visible} shown now).</span>
      </div>
      {loadError ? <p className="admin-empty-state" role="alert">{loadError}</p> : null}
      <div className="admin-manager-toolbar"><p>{list.length} package{list.length === 1 ? '' : 's'}</p><button type="button" className="btn-primary" onClick={() => open(blank())}>+ Add package</button></div>
      {editing && !editing.id ? form : null}
      {packages === null && !loadError ? <p className="admin-empty-state">Loading packages…</p> : null}
      <div className="admin-project-list">
        {list.map((pkg, i) => (
          <div key={pkg.id}>
            <article className={`admin-project-row${editing?.id === pkg.id ? ' is-editing' : ''}${pkg.isPublished ? '' : ' is-hidden'}`}>
              <span className="admin-project-status-dot" style={{ background: pkg.isPublished ? '#22c55e' : 'var(--bbw-muted)' }} />
              <div>
                <h3>{pkg.name}</h3>
                <p>{pkg.price ? <span>{pkg.price}</span> : <span>No price</span>}<span>{pkg.items.length} included</span>{!pkg.isPublished && <span>Hidden from the website</span>}</p>
              </div>
              <div className="admin-project-row-actions">
                <button type="button" onClick={() => (editing?.id === pkg.id ? setEditing(null) : open(pkg))}>{editing?.id === pkg.id ? 'Close' : 'Edit'}</button>
                <button type="button" disabled={i === 0 || busy} aria-label={`Move ${pkg.name} up`} onClick={() => move(i, -1)}>↑</button>
                <button type="button" disabled={i === list.length - 1 || busy} aria-label={`Move ${pkg.name} down`} onClick={() => move(i, 1)}>↓</button>
                <button type="button" disabled={busy} onClick={() => toggle(pkg)}>{pkg.isPublished ? 'Hide' : 'Show'}</button>
                <button type="button" className="is-danger" disabled={busy} onClick={() => remove(pkg)}>Delete</button>
              </div>
            </article>
            {editing?.id === pkg.id ? form : null}
          </div>
        ))}
        {packages !== null && list.length === 0 && !editing ? <p className="admin-empty-state">No packages yet. Select “Add package” to create one.</p> : null}
      </div>
    </section>
  )
}
