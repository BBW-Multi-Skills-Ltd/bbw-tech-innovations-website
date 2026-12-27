// Google Analytics: the measurement ID and our own events. Events go nowhere
// unless the visitor allowed analytics (components/privacy/GoogleAnalytics.tsx
// only loads gtag then).

/** The GA4 measurement ID (G-XXXXXXXXXX), or null when Analytics isn't set up. */
export const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '')
  ? (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID as string)
  : null

/** Sends a GA4 event when Google Analytics is running; otherwise does nothing. */
export function track(name: string, params: Record<string, string | number | boolean> = {}) {
  const gtag = (globalThis as { gtag?: (...args: unknown[]) => void }).gtag
  if (typeof gtag === 'function') gtag('event', name, params)
}
