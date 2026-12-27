import type { Metadata, Viewport } from 'next'
import { Fraunces, JetBrains_Mono, Outfit } from 'next/font/google'
import { InlineScript } from '@/components/InlineScript'
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister'
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME } from '@/lib/seo'
import { SITE_URL } from '@/lib/site-url'
import { themeScript } from '@/lib/theme-preference'
import './globals.css'

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
})

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
})

const shareDescription = 'We build websites, applications, SaaS products, and intelligent digital systems for businesses ready to grow.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: '%s | BBW Tech Innovations',
  },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  // Search Console's HTML tag, only when set (DNS or the HTML file are the other ways to verify).
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
  // Canonical URLs are set per page (homepage, privacy, case studies), all on SITE_URL.
  // Small PNG fallbacks (rendered from bbw-icon.svg): the 806 KB bbwlogo.png here slowed every page's first load.
  icons: {
    icon: [{ url: '/logos/bbw-icon.svg', type: 'image/svg+xml' }, { url: '/logos/bbw-icon-192.png', type: 'image/png', sizes: '192x192' }],
    apple: [{ url: '/logos/apple-touch-icon.png', sizes: '180x180' }],
  },
  // Installed on an iPhone's Home Screen: opens full screen (app/manifest.ts is the rest).
  appleWebApp: { capable: true, title: 'BBW Tech', statusBarStyle: 'black' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'BBW Tech Innovations',
    locale: 'en_NG',
    title: 'BBW Tech Innovations',
    description: shareDescription,
    // Images: app/opengraph-image.tsx (and one per case study).
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BBW Tech Innovations',
    description: shareDescription,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f6f3' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-NG" data-theme="dark" suppressHydrationWarning className={`${fraunces.variable} ${outfit.variable} ${jetbrainsMono.variable}`}>
      <head>
        {/* Lets CSS hide not-yet-played intro states only when JS can play them */}
        <InlineScript html={`document.documentElement.classList.add("js")`} />
        {/* Saved theme, else the system setting, else dark: set before first paint */}
        <InlineScript html={themeScript} />
      </head>
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
