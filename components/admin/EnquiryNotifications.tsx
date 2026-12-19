'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/browser'

type State = 'checking' | 'unsupported' | 'install-first' | 'denied' | 'off' | 'on'

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? ''

/** The VAPID public key (base64url) as the bytes PushManager.subscribe wants. */
function keyBytes(base64url: string) {
  const base64 = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0))
}

const isIos = () => /iPhone|iPad|iPod/i.test(navigator.userAgent)
const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

async function registration() {
  return (await navigator.serviceWorker.getRegistration('/')) ?? navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
}

/**
 * Admin → Enquiries: push notifications for new enquiries on this device.
 * Each device (phone, laptop) is turned on separately and stored in
 * push_subscriptions; the submit-enquiry edge function notifies them all. On
 * iPhone and iPad, Apple only allows this in the installed app (Home Screen).
 */
export default function EnquiryNotifications({ onSaved }: { onSaved: (message: string) => void }) {
  const [state, setState] = useState<State>('checking')
  const [busy, setBusy] = useState(false)

  const check = useCallback(async () => {
    if (!PUBLIC_KEY || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setState(isIos() && !isInstalled() ? 'install-first' : 'unsupported')
      return
    }
    if (Notification.permission === 'denied') return setState('denied')
    const reg = await navigator.serviceWorker.getRegistration('/')
    const sub = await reg?.pushManager.getSubscription()
    setState(sub ? 'on' : 'off')
  }, [])
  useEffect(() => { const t = window.setTimeout(() => void check().catch(() => setState('unsupported')), 0); return () => window.clearTimeout(t) }, [check])

  const turnOn = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') { setState(permission === 'denied' ? 'denied' : 'off'); return }
      await registration()
      const reg = await navigator.serviceWorker.ready
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUBLIC_KEY) }))
      const json = sub.toJSON()
      const { error } = await supabase.from('push_subscriptions').upsert(
        { endpoint: sub.endpoint, p256dh: json.keys?.p256dh ?? '', auth: json.keys?.auth ?? '', user_agent: navigator.userAgent.slice(0, 300) },
        { onConflict: 'endpoint' },
      )
      if (error) { await sub.unsubscribe(); throw new Error(error.message) }
      setState('on')
      onSaved('Notifications turned on for this device.')
    } catch (error) {
      onSaved(`Could not turn on notifications. ${error instanceof Error ? error.message : ''}`.trim())
    } finally { setBusy(false) }
  }

  const turnOff = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      const reg = await navigator.serviceWorker.getRegistration('/')
      const sub = await reg?.pushManager.getSubscription()
      if (sub) {
        await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
        await sub.unsubscribe()
      }
      setState('off')
      onSaved('Notifications turned off for this device.')
    } catch { onSaved('Could not turn off notifications. Please try again.') }
    finally { setBusy(false) }
  }

  const test = async () => {
    if (!supabase) return
    setBusy(true)
    try {
      const { data, error } = await supabase.functions.invoke('push-test', { body: {} })
      if (error) {
        const detail = error.context instanceof Response ? await error.context.json().catch(() => null) : null
        throw new Error(detail && typeof detail.error === 'string' ? detail.error : 'Could not send the test.')
      }
      onSaved(`Test sent to ${(data as { sent?: number })?.sent ?? 0} of your devices.`)
    } catch (error) { onSaved(error instanceof Error ? error.message : 'Could not send the test.') }
    finally { setBusy(false) }
  }

  const text: Record<State, string> = {
    checking: 'Checking this device…',
    unsupported: 'This browser can’t receive push notifications.',
    'install-first': 'On iPhone and iPad: tap Share → “Add to Home Screen”, open BBW Tech from your Home Screen, sign in, then turn notifications on here.',
    denied: 'Notifications are blocked for this site. Allow them in your browser or phone settings, then reload this page.',
    off: 'Get a notification on this device whenever someone sends an enquiry.',
    on: 'This device gets a notification whenever someone sends an enquiry.',
  }

  return (
    <div className="admin-enquiry-note mb-6 flex flex-wrap items-center gap-3">
      <p className="m-0 min-w-[220px] flex-1"><strong>Notifications on this device.</strong> {text[state]}</p>
      {state === 'off' ? <button type="button" className="btn-primary px-4! py-2! text-[12px]!" disabled={busy} onClick={() => void turnOn()}>{busy ? 'Turning on…' : 'Turn on notifications'}</button> : null}
      {state === 'on' ? (
        <>
          <button type="button" className="admin-secondary-button" disabled={busy} onClick={() => void test()}>Send a test</button>
          <button type="button" className="admin-secondary-button" disabled={busy} onClick={() => void turnOff()}>Turn off</button>
        </>
      ) : null}
    </div>
  )
}
