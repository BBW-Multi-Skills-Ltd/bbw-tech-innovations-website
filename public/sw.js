// BBW Tech Innovations service worker: makes the site installable and shows
// push notifications for new enquiries (sent by the submit-enquiry edge
// function to devices that turned them on in Admin → Enquiries).
// No offline caching: every page always comes fresh from the server.

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('push', event => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { data = { body: event.data ? event.data.text() : '' } }
  const title = data.title || 'BBW Tech Innovations'
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: '/logos/bbw-icon-192.png',
    badge: '/logos/bbw-badge-96.png',
    tag: data.tag || 'bbw-enquiry',
    renotify: true,
    data: { url: data.url || '/admin?tab=enquiries' },
  }))
})

// Tapping the notification opens (or focuses) the admin's enquiries.
self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || '/admin', self.location.origin).href
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const open = windows.find(client => client.url.startsWith(self.location.origin + '/admin'))
    if (open) { await open.focus(); return open.navigate ? open.navigate(url) : undefined }
    return self.clients.openWindow(url)
  })())
})
