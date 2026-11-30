const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN

// Browser error reporting, as on the Vite site: production only, no personal
// data, no request bodies or cookies, no query strings, no tracing.
//
// The SDK (about 170 KB) loads on the visitor's first interaction, or 10
// seconds after the page loads, whichever comes first, so it stays out of the
// page's start-up work. Errors before then aren't reported.
function startSentry() {
  void import('@sentry/nextjs').then(Sentry => {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV,
      // Sentry 11's replacement for sendDefaultPii: false.
      dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
      tracesSampleRate: 0,
      beforeBreadcrumb(breadcrumb) {
        return breadcrumb.category === 'fetch' || breadcrumb.category === 'xhr' ? null : breadcrumb
      },
      beforeSend(event) {
        if (event.request) {
          delete event.request.data
          delete event.request.cookies
          if (event.request.url) {
            const url = new URL(event.request.url)
            event.request.url = `${url.origin}${url.pathname}`
          }
        }

        delete event.user
        return event
      },
    })
  })
}

if (dsn && process.env.NODE_ENV === 'production') {
  const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
  let timer = 0
  const start = () => {
    events.forEach(name => window.removeEventListener(name, start))
    window.clearTimeout(timer)
    startSentry()
  }
  events.forEach(name => window.addEventListener(name, start, { once: true, passive: true }))
  const later = () => { timer = window.setTimeout(start, 10_000) }
  if (document.readyState === 'complete') later()
  else window.addEventListener('load', later, { once: true })
}
