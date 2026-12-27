'use client'

import { lazy, Suspense, useCallback, useMemo, useState, type ReactNode } from 'react'
import Header from '@/components/layout/Header'
import { ScrollSync } from '@/components/ScrollSync'
import { SmoothScroll } from '@/components/SmoothScroll'
import CookieConsent from '@/components/privacy/CookieConsentBanner'
import { GoogleAnalytics } from '@/components/privacy/GoogleAnalytics'
import type { ContactDetails } from '@/components/contact/ContactForm'
import type { IntakeOptions } from '@/lib/bbwflow/options'
import useTheme from '@/lib/hooks/useTheme'
import { SiteActionsContext } from './SiteActions'

const ContactForm = lazy(() => import('@/components/contact/ContactForm'))

/** The site's interactive frame (homepage and case studies): nav, theme, contact form, cookies. */
export default function HomeShell({ intakeOptions, contact, adminTapCount, children }: { intakeOptions: IntakeOptions; contact: ContactDetails; adminTapCount: number; children: ReactNode }) {
  const { dark, toggleTheme } = useTheme()
  const [contactOpen, setContactOpen] = useState(false)
  const openContact = useCallback(() => setContactOpen(true), [])
  const actions = useMemo(() => ({ dark, toggleTheme, openContact }), [dark, toggleTheme, openContact])

  return (
    <SiteActionsContext.Provider value={actions}>
      <SmoothScroll>
      <ScrollSync />
      <div className="bg-bbw-bg text-bbw-fg font-sans">
        <Header adminTapCount={adminTapCount} />
        {children}
        {contactOpen && <Suspense fallback={null}><ContactForm open={contactOpen} options={intakeOptions} contact={contact} onClose={() => setContactOpen(false)} /></Suspense>}
        <CookieConsent />
        <GoogleAnalytics />
      </div>
      </SmoothScroll>
    </SiteActionsContext.Provider>
  )
}
