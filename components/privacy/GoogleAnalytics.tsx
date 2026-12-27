'use client'

import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { readCookiePreferences } from '@/components/privacy/cookieConsent'
import { GA_ID } from '@/lib/analytics'

// Google Analytics 4, only for visitors who allow "Analytics" in the cookie
// banner, never inside a frame (the admin's phone preview) and off entirely
// until NEXT_PUBLIC_GA_MEASUREMENT_ID is set. Page views, outbound clicks
// (WhatsApp, live sites) and file downloads come from GA's enhanced
// measurement; our own events go through lib/analytics.ts.

const SAVED_EVENT = 'bbw:cookie-preferences-saved'
const subscribe = (onChange: () => void) => {
  window.addEventListener(SAVED_EVENT, onChange)
  return () => window.removeEventListener(SAVED_EVENT, onChange)
}
const cookieSnapshot = () => document.cookie
const serverSnapshot = () => undefined

type Gtag = (...args: unknown[]) => void

function loadAnalytics(id: string) {
  const w = window as unknown as { gtag?: Gtag; dataLayer?: unknown[] }
  if (w.gtag) return
  w.dataLayer = w.dataLayer || []
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params -- gtag expects the arguments object
    w.dataLayer!.push(arguments)
  }
  w.gtag('js', new Date())
  w.gtag('config', id)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
  document.head.appendChild(script)
}

/** Removes Google Analytics' cookies (_ga, _ga_<id>) from this site. */
function clearAnalyticsCookies() {
  for (const name of document.cookie.split('; ').map(cookie => cookie.split('=')[0])) {
    if (!name.startsWith('_ga')) continue
    for (const domain of ['', `; domain=.${location.hostname}`, `; domain=${location.hostname}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`
    }
  }
}

export function GoogleAnalytics() {
  const cookies = useSyncExternalStore(subscribe, cookieSnapshot, serverSnapshot)
  const allowed = useMemo(() => (cookies === undefined ? undefined : readCookiePreferences()?.analytics === true), [cookies])

  useEffect(() => {
    if (!GA_ID || allowed === undefined || window.top !== window.self) return
    const loaded = typeof (window as unknown as { gtag?: Gtag }).gtag === 'function'
    if (allowed) loadAnalytics(GA_ID)
    else if (loaded) {
      // Turned off after it was on: forget its cookies and reload, so it stops.
      clearAnalyticsCookies()
      window.location.reload()
    }
  }, [allowed])

  return null
}
