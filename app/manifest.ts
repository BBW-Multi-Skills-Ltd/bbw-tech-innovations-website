import type { MetadataRoute } from 'next'

/** Makes the site installable (Add to Home Screen). The service worker is public/sw.js. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'BBW Tech Innovations',
    short_name: 'BBW Tech',
    description: 'BBW Tech Innovations builds digital products, software, and technology solutions for businesses and entrepreneurs.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#09090b',
    icons: [
      { src: '/logos/bbw-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/logos/bbw-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/logos/bbw-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
