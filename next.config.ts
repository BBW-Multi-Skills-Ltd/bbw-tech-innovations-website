import type { NextConfig } from "next";

// Security headers for every response. The Content-Security-Policy allows only
// what the site uses: Supabase (data, auth, edge functions, realtime),
// Cloudinary (admin uploads), Sentry (error reports), YouTube no-cookie (demo
// videos) and api.qrserver.com (app QR codes). Images and videos may come
// from any https URL (admin-entered). Next.js needs inline scripts/styles;
// development also needs eval (React Refresh).
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
const dev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  // Google Analytics (gtag.js) loads only after a visitor allows analytics cookies.
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  [
    "connect-src 'self'",
    supabase ? `${supabase.origin} wss://${supabase.host}` : "https://*.supabase.co wss://*.supabase.co",
    "https://api.cloudinary.com https://*.sentry.io",
    "https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
    dev ? "ws:" : "",
  ].filter(Boolean).join(" "),
  "frame-src https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // The admin's phone preview frames the site itself; nobody else may.
  "frame-ancestors 'self'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Nothing on the site uses these (video enquiries were removed).
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: { position: "bottom-right" },
  // Development only: let other devices on the home network (192.168.x.x) open the dev server.
  allowedDevOrigins: ["192.168.*.*"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The service worker: always fetched fresh, so updates reach installed apps.
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
      // The admin and development pages are never indexed.
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/dev/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async redirects() {
    // The live site sent /cms to the admin; keep that link working.
    return [{ source: "/cms", destination: "/admin", permanent: false }];
  },
};

export default nextConfig;
