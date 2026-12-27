'use client'

import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'

interface SiteActions {
  dark: boolean
  toggleTheme: () => void
  /** Opens the contact form. */
  openContact: () => void
}

export const SiteActionsContext = createContext<SiteActions | null>(null)

export function useSiteActions() {
  const actions = useContext(SiteActionsContext)
  if (!actions) throw new Error('useSiteActions must be used inside HomeShell.')
  return actions
}

/** "Book a Consultation" buttons: slide in the contact form. */
export function ConsultationButton({ className = 'btn-primary', style, children = 'Book a Consultation →' }: { className?: string; style?: CSSProperties; children?: ReactNode }) {
  const { openContact } = useSiteActions()
  return <button type="button" onClick={() => openContact()} className={className} style={style}>{children}</button>
}
