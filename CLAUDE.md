@AGENTS.md

# bbwtechinnovation.com

Website and admin for **BBW Tech Innovations**, the technology arm of BBW Multi-Skills Ltd. We are refactoring it to use the same approach as the owner's personal portfolio at `C:\dev\prospermatarh` (read its `CLAUDE.md`, `AGENTS.md` and `docs/DESIGN.md` for reference; **never modify that repo**).

## Goal (all phases)

Keep BBW's brand exactly: colours (`--bbw-*` tokens, accent `#2979FF`), fonts (Fraunces, Outfit, JetBrains Mono), wording, and the dark/light themes. What changes is the structure and how we present work:

1. Move from Vite + React Router to Next.js 16 (App Router, Turbopack, TypeScript, Tailwind v4), the same setup as the portfolio (same Next.js version).
2. A new hero like the portfolio's: giant "BBW TECH" word behind, a 3D BBW logo standing on a floor line (React Three Fiber), sentence and buttons below. The current hero becomes the next section. The owner provides a clean SVG of the logo.
3. Three horizontal intro panels like the portfolio: **Who we are** (a company card: BBW Tech as the technology arm of BBW Multi-Skills Ltd, the business arms as a small connected diagram with status, location; no photo), **What we've built** (up to 3 featured projects), **Let's work together** (start a project, WhatsApp, video enquiry).
4. Each project gets its own case study page at `/work/[slug]` using the portfolio's case study system (blocks, PhoneFrame/LaptopFrame, journeys, Mermaid diagrams drawn on save, AI agent prompts), restyled in BBW blue. This replaces the project popup. Keep "Our Products" (own) and "Client Work" as two groups. Existing project content (about, roles, features, tech, review) is converted into blocks automatically so nothing is lost.
5. Admin: keep the current multi-user admin (roles, invites, permissions), Cloudinary uploads, enquiries including video, and add the portfolio's case study editor with live preview.
6. Polish and launch: per-page metadata and Open Graph images, sitemap, Lighthouse, switch the domain.

## Phases

1. **Move to Next.js, same look.** *Done (Nov 2026)* on branch `nextjs`; see "How it is built" below.
2. **New hero with the 3D BBW logo.** *Done (Nov 2026)*, see "The hero and 3D logo" below.
3. **Three intro panels.** *Built (Nov 2026)*; waiting on the `is_featured` migration, see "The intro slides" below.
4. **Case study pages.** *Done (Nov 2026)*, see "Case studies" below.
5. Admin: case study editor with live preview (item 5). *Built (Nov 2026)*, see "Case study editor" below.
6. Polish and launch (item 6). *Prepared (Nov 2026)*, see "Launch preparation" below and docs/LAUNCH.md.

## Rules

- **One phase at a time.** At the end of each: `npm run build` and `npm run lint` with zero errors, check it in the browser at desktop and ~390px phone width, then stop and summarise what changed and what the owner should check.
- Work on the git branch **`nextjs`**. The live site stays on `main`, untouched, until the new version is ready. **The owner commits and pushes**; tell them the commands.
- **The Supabase project is LIVE production and has no automatic backups.** Before ANY migration: run `npm run backup:db`, show the owner the migration SQL and wait for their OK. Migrations only **add** tables/columns; never drop or rename anything the current live site (on `main`) uses.
- **Ask before adding any dependency.** Expected ones: next, gsap, lenis, three, @react-three/fiber, @react-three/drei, mermaid, @sentry/nextjs (in place of @sentry/react).
- Never commit secrets. Public env vars are `NEXT_PUBLIC_*`; keys live in `.env.local` (git-ignored); keep `.env.example` updated with names only.
- **Never invent content:** no made-up clients, numbers, reviews or dates. Missing content stays as a visible `[placeholder]`.
- Server components by default; `"use client"` only where needed. Small components named for what they show.

## How it is built (after Phase 1)

- Next.js 16.4.6, Turbopack, `cacheComponents` + `partialPrefetching` (as the portfolio). `app/` at the project root, no `src/`. Imports use `@/…`.
- **Tailwind v4 via `@tailwindcss/turbopack`.** package.json has `tailwindcss ^4.3.3` and `@tailwindcss/turbopack ^4.3.5` (it never was pinned to 4.3.3, despite an earlier note). With 4.3.5, `npm run build` works but **`next dev` fails** on `next/font` ("Can't resolve '@vercel/turbopack-next/internal/font/google/font'"); pinning `@tailwindcss/turbopack` to `4.3.3` is the known fix (owner's decision, Dec 2026). Until then, test with `npm run build && npx next start`.
- `app/globals.css` imports the original stylesheets from `styles/` into cascade layers (`foundation.css` → `base`, the rest → `components`) so Tailwind utilities win over them, like the old inline styles did. The `--bbw-*` tokens are Tailwind colours (`bg-bbw-surface`, `text-bbw-muted`, `border-bbw-border`…); fonts are `font-display` (Fraunces), `font-sans` (Outfit), `font-mono` (JetBrains Mono), loaded with `next/font` as `--font-fraunces` / `--font-outfit` / `--font-jetbrains-mono`.
- **Public pages read Supabase on the server**: `lib/site-content.ts` → `getSiteContent()` (`'use cache'`, tag `content`, `cacheLife('minutes')`, 8 s timeout, bundled defaults from `lib/data/*` when Supabase is empty or unreachable). Reads live in `lib/cms/contentRepository.ts` and take an optional client (`lib/supabase/public.ts` on the server, `lib/supabase/browser.ts` in the admin).
- **Admin saves refresh the public pages**: `useAdminData` calls the server action `app/actions/refresh-content.ts` after every save; it checks the user's token and CMS role, then `updateTag('content')`.
- Homepage: `app/page.tsx` (server) renders server sections inside `components/home/HomeShell.tsx` (client: theme, contact form, cookie banner). Buttons that open things are small client components (`StartProjectButton`, `ProjectDetailsButton`) using `useSiteActions()`.
- Admin (`/admin`, `/admin/account`, `/admin/reset-password`, `/admin/accept-invite`, `/admin/confirm-email`) is still client-side, as before; `app/admin/layout.tsx` sets noindex. `/cms` redirects to `/admin` (`next.config.ts`).
- Supabase Edge Functions in `supabase/functions/` (enquiries, invites, Cloudinary signatures) are unchanged.
- Sentry: `instrumentation-client.ts` (browser only, production only, no personal data); crashes show `app/error.tsx` / `app/global-error.tsx`.
### The hero and 3D logo (Phase 2)

- `components/hero/BrandHero.tsx`, ported from the portfolio's GuideHero: giant "BBW TECH" behind, floor line, the logo standing on it at the right, "BBW Tech *Innovations*" (the page's only h1) + the meta-description sentence, "Start a Project" (contact form) and "Our Work" (#work). The old hero (`HeroSection`, heading now an h2) follows it unchanged. Styles in `styles/hero.css` (`gh-*`, intro only with the `js` class set in `app/layout.tsx`).
- Walk: `useLogoWalk.ts` (drag, walk, hello bubble, idle ±40° swing that never shows the back; reduced motion: follows the drag only), start-up: `useHeroStart.ts`, sizing: `logo-size.ts` (sizes the logo's **box = the SVG viewBox 1557 × 777**; `placeLogoScript` repeats the same sums before first paint; keep them in sync). Bubble greetings are owner-approved: "Hello!", "Hi there!", "Welcome to BBW Tech!", "Let's build something."
- Logo: `public/logos/bbw-logo.svg` (official vector; paths `#swoosh` = swoosh + first B, `#b`, `#w`; never redraw). `components/logo3d/shared.tsx` loads that file and extrudes each path separately (swoosh 14 units forward; bevel cut inward with `bevelOffset` so the silhouette stays the SVG's). Look (tuned against bbwlogo.png with the owner, Nov 2026): deep, saturated royal blue. Vertex colours by height over the letters' band: the letters (and the first B, picked out of the swoosh path by area, `FIRST_B`) go to dark navy at their bottoms; the swoosh stays vivid royal blue all round (brightest on its top arc). Sides darkened to deep navy by how far each face turns from the front. Full metal (no diffuse, so nothing washes the blue out to pastel) with a light satin clear coat; a blue front fill, direct white/cyan edge lights for cyan-blue bevel highlights, no tone mapping. `lib/bbw-logo.ts` holds the logo's constants.
- Phones/tablets (`STILL_LOGO_QUERY` in `components/logo3d/webgl.ts`) get `public/logos/bbw-logo-3d.webp`; three.js loads only on desktop with WebGL; no WebGL → `FlatLogo` (the SVG as a CSS mask over the brand gradient). **After changing the 3D look, re-render the still** at `/dev/logo-still` (development only; instructions in that page).
- Favicon: `public/logos/bbw-icon.svg` (the SVG with the gradient, square viewBox), PNG fallback `bbw-icon-192.png`. The header logo uses `bbwlogo.png` through next/image.

### The intro slides (Phase 3)

- `components/intro/IntroSlider.tsx` (+ `IntroPanel`), ported from the portfolio's Hero: desktop ≥960px pins with GSAP and scroll moves the panels sideways (progress bar, "01 / 03"); phones/tablets use the CSS sticky version (`lib/phone-slides.ts`, snaps to the nearest slide; compact `stick:` styles, tablets ≥768px keep images); reduced motion stacks. Styles: `styles/intro.css`.
- **Cascade-layer trap:** our stylesheets sit in a layer *below* Tailwind utilities (unlike the portfolio's unlayered CSS). Never put utility classes for the same properties (position, height, display) on elements that `intro.css`/`hero.css` style, or the utility silently wins (this broke the sticky hold until fixed).
- Panels: `WhoWeArePanel` (former hero headline + paragraph, company card: since Dec 2026 a proof card of live work, owner's decision: no business arms on the website; edited in admin → Homepage card, stored as `proofCard` inside the `company_details` setting, defaults in `lib/data/siteContent.ts`; project names in titles link to their case studies), `BuiltPanel` (`lib/featured-projects.ts`: up to 3 `is_featured` projects in list order, own first; falls back to the first 3 until any are featured; cards open the project popup), `WorkTogetherPanel` (see Phase 5 follow-ups: WhatsApp or "Type a Message" highlighted). Panel 2 heading and fallback approved by the owner.
- Background: `components/hero/AnimatedHeroGrid.tsx` sits in the held part of the slider; pauses off screen (IntersectionObserver), one still pattern with reduced motion, redraws on theme change (`data-running` shows its state).
- Smooth scroll: `components/SmoothScroll.tsx` + `ScrollSync.tsx` (portfolio's; Lenis on mouse/trackpad only, handles in-page links; sections have `scroll-margin-top: 80px`). No CSS `scroll-behavior: smooth` (it fights the pin and snap).
- Company details gained an optional `whatsapp` (same `site_settings` JSON, no migration).
- **Pending migration** `supabase/migrations/20261123090000_add_project_is_featured.sql` (adds `projects.is_featured`). Until it's applied, **saving a project from this branch's admin fails** (the save writes `is_featured`). `npm run backup:db` currently fails with a 403 from the Supabase CLI (account lacks privileges): fix the CLI login first.

### Case studies (Phase 4)

- `/work/[slug]` (`app/work/[slug]/page.tsx`): the slug is the project's `id` (set from the name when created; the admin can't change it later). Coming-soon own products and unpublished projects 404 (`hasCaseStudy` in `lib/case-studies/data.ts`). Per-page title, description and canonical; no footer (ends with "Next project"), as in the portfolio.
- Ported from the portfolio and restyled: `components/case-study/` (CaseStudyArticle, Blocks, FlowJourney, SectionPills, DiagramFigure + LazyDiagram, JourneyDeviceToggle, DeviceFrame, DemoVideo, RichText), `components/PhoneFrame.tsx`, `LaptopFrame.tsx`, `Reveal.tsx`, `lib/case-studies/types.ts`, `lib/screens.ts`, `/diagrams/[id]`. BBW additions: a `review` block, numbered lists, chip groups, a QR code on the cover, and the drawn preview (`components/projects/DrawnScreen.tsx`) inside the frame until real screenshots exist.
- Content: `case_study_blocks` table (migration 20261124090000; RLS: public reads published blocks of published projects, CMS editors write; `public_data` computed column). **No blocks are stored yet:** every page is built from the project's fields by `lib/case-studies/from-project.ts` (cover ← name/tagline/status/year/platform/category/live site/QR/demo/card image; Overview ← about; Features ← features; Team ← roles; Tech stack ← tech; Client review ← review). Stored blocks, when a project has any, replace that.
- Homepage: `components/work/` (SelectedWork + WorkTabs + WorkCard) replaces the Products and Work sections ("Our products" / "Client work"; heading "Projects we've built." approved by the owner); `#products` is an anchor at its top. The project popup and its components are gone.
- In development the dev server can serve a stale server render after edits (hydration warnings on the nav links); a fresh build/restart clears it. Unknown slugs return a real 404 only in production builds.

### Project types and the demo section (after Phase 4)

- `lib/project-types.ts` (ported): website, mobile, pwa, web_mobile, web_pwa, plus web_role for the combined types; `devicesFor`, `hasWebsite`, `hasApp`, `isPwa`. Columns `projects.project_type` / `web_role` (migration 20261124120000; filled from `kind`/`badge`). **`kind` and `badge` stay: the live site (main) reads them.** `projectTypeOf()` falls back to them for rows without a type; every save writes both, kept in step by `legacyFields()` (kind 'app' for anything with an app or PWA; client work's badge 'website' unless it's app-only). `projects.journey_start` (migration 20261227120000; admin "Feature steps open on", shown when the website is the same product) sets which device the case study's Phone / Desktop toggle opens on; empty = phone.
- Admin project form: "Project type" dropdown (decides the app fields and the website URL field), "Website role" for the combined types; the old "Project Badge" select is gone (derived).
- Work tabs: All · Mobile apps (mobile, pwa, combined) · Websites (website, combined); each card says "Our product" or "Client work"; frames follow `devicesFor` (combined = laptop with the phone in front).
- Case studies: the demo is its own "See it in action" section (a `video` block with `frame: 'auto'`): played inside the phone (apps, PWAs) or laptop (websites, combined), card image as poster, never autoplays. The cover no longer shows it.
- `liveSiteUrl()` collapses a doubled scheme ("https://https://…"); Pearl The Braider's stored URL has one and should be fixed in the admin.

### The agency case study layout (Nov 2026)

- Case studies are for winning clients. Order: cover → **The brief** (the client's/market's problem, in business words) → **What we built** (features as zigzag journeys: an outcome headline about what the end customer can do, the steps screen by screen, and "What this meant for the business": a real result or a visible [placeholder]) → **See it in action** → **The result** (real outcomes only, visible [placeholders] for missing numbers) → **The team**, then **Built with** (short, plain) → **Client review** → "Let's build something worth building." call to action → "Next project". **No system design or database diagrams on BBW case studies.**
- Visible placeholders only in two places: a flow's `business` line and a list with `showPlaceholders` (The result). Everywhere else empty/[placeholder] content is hidden.
- Where blocks come from (`lib/case-studies/data.ts`): the database → bundled in code (`lib/case-studies/bundled/`, Prezpa) → built from the project's fields (`from-project.ts`, same order; no "The result", as there's no field for it).
- **Prezpa** (`bundled/prezpa.ts`): rewritten from the portfolio's case study in "we" voice, wording approved by the owner; every fact kept, nothing added; the work presented as a team's roles (the owner's choice for the agency). Status "Live" (update the admin's status to match). No real screenshots exist yet (the portfolio's storage only had two images from another app, "Enzito"), so the journey steps show numbered empty phones until screenshots (1080 × 2280) are added; the cover uses the card image. Type stays "Mobile app" until desktop screenshots exist (then "Website + mobile app", web role "product").

### Homepage sections polish (Phase 5)

- What We Build: the grid is unchanged; each box's content appears in a quick wave (`Reveal`, 0.06s stagger). The boxes themselves don't fade: the grid's 1px lines are its background showing between them.
- Technologies: words, no logos, grouped by what they do for a client (`lib/content/tech-groups.ts`, groups approved by the owner). The admin keeps one flat list; unknown words go to a last "More tools" group, "And more" stays at the end. Groups reveal one after another.
- How We Work: a scroll-driven timeline (`components/sections/ProcessSection.tsx`, `styles/process.css`): a line fills as you scroll; each step lights up and opens when it passes 62% of the screen and stays open (so nothing above collapses); clicks still toggle; "Expand to view all" kept. Reduced motion: not scroll-driven, one step open at a time by click. Step 02's note is now "So your budget goes into something people actually want." (default in `lib/content/process.ts`; the admin can override it).
- About: the business arms list is gone (arms are kept in the admin only); the text stays in view (sticky) beside the four pillars. `BusinessArms.tsx` removed.
- Testing note: on desktop with a mouse, Lenis smooths scrolling and overrides big programmatic `scrollTo` jumps in headless tests; test with touch emulation (no Lenis) or small steps.

### Phase 5 follow-ups (Nov 2026)

- **Project logo covers:** `projects.logo_url` (migration 20261125090000, applied). Admin → project → "Project logo" (transparent PNG, SVG or WebP via Cloudinary). When set, the card image area of the featured cards (intro panel 2) and the work cards shows `components/projects/LogoCover.tsx`: the logo contained in an inset box (18% / 16%) on a soft radial gradient of the accent colour (`lib/logo-cover.ts`; very light accents are darkened and very dark ones lifted, the logo is never changed). No logo → the card image or drawn preview as before.
- "View case study →" on every card that has a page (featured cards: a line at the bottom; work cards: the main button).
- **Video enquiries removed from the public site** (the panel 3 tile, the form's mode choice, the recorder). Panel 3: WhatsApp (when set in Company details) is the highlighted tile beside "Type a Message"; without it, "Type a Message" is the highlight. Past video enquiries stay viewable in Admin → Enquiries; the storage bucket and edge functions are untouched.
- **Music player removed** from the site and admin (the "Music" tab). The `music_url` row in `site_settings` stays (the live site on main reads it); nothing here reads it.
- **Theme:** `lib/theme-preference.ts` + `lib/hooks/useTheme.ts`. A head script sets `data-theme` before first paint: saved choice (`localStorage` `bbw-theme`), else the system setting, else dark. The toggle saves the choice only when preference cookies are allowed (turning them off forgets it); without a saved choice the site follows system changes live. `themeColor` per scheme.

### Start a project → BBWFlow (Nov 2026)

- **Dec 2026 (owner):** every public "Start a Project" / "Type a Message" now says **"Book a Consultation"** (`ConsultationButton` in `SiteActions.tsx`), because visitors may not have a project yet. The form is a full-width drawer sliding in from the right (`.contact-drawer` in `styles/foundation.css`), with `ContactIntro.tsx` beside the fields. There is no calendar: the wording says we reply to arrange a time. Same server action as below. **Phone:** country code list (`lib/data/countries.ts`) + `lib/phone.ts` → always sent as +code number. **Budget:** ₦, £, $ or € (`lib/budgets.ts`; starts from the country, visitor can change it); BBWFlow only has naira ranges, so others go as `guidance` with the real range at the top of the message.
- The contact form is now the short "Start a project" form (`components/contact/ContactForm.tsx` + `StartProjectFields.tsx`): name, business name (optional), email and/or WhatsApp (at least one), project type and budget, "Tell us about your project", plus the hidden `website` spam trap. Wording approved by the owner.
- BBWFlow (our operations app, `C:devBBWFlow.App`, read only; contract in its `server/routes/website-intake.ts` and `scripts/verify-website-intake.ts`). `lib/bbwflow/intake.ts` (server only; env `BBWFLOW_API_URL`, `BBWFLOW_INTAKE_KEY`, never NEXT_PUBLIC_, never logged): `getIntakeOptions()` (`'use cache'`, `cacheLife('hours')`, bundled copy in `lib/bbwflow/options.ts` when unreachable) and `submitIntake()` (8 s limit). Pages pass the options to `HomeShell` → the form.
- Server action `app/actions/start-project.ts`: spam trap → per-visitor limit (`lib/rate-limit.ts`: in memory, 5 submissions per hashed IP per 10 min; retries of the same submission don't count; soft on Vercel) → BBWFlow. One Idempotency-Key (UUID) per submission, kept in the form while the answers are unchanged, so a retry returns the same lead. 400 → field errors on our fields (BBWFlow `phone` = our WhatsApp; both contact fields flagged when neither is given); project type/budget refused, 401/503/409/429, timeout or not configured → logged, then the **fallback**: Supabase `enquiries` via the `submit-enquiry` edge function (all fields in the message; email sent as before). The visitor sees an error only if both fail. Success shows "Continue to the full brief" with the `briefUrl` exactly as returned.
- `submit-enquiry` accepts email **or** phone since Nov 2026 (deployed); reply-to only with an email.
- Admin: "Enquiries (archive & fallback)" with a note that new enquiries go to BBWFlow.
- Locally BBWFlow runs on http://localhost:8787 (may move to 8788+).

### Case study editor (Phase 6, Nov 2026)

- Admin → a project → **Case study** opens `components/admin/case-study/CaseStudyStudio.tsx` (ported from the portfolio) in place of the list: **Page** (the public page's own Cover + sections + `CaseStudyBlock`; click a block to edit it in the side panel, the page updates as you type; ↑/↓, Show/Hide, Delete, "+ Add block" on each block), **Phone** (the saved live page in an iframe at 390px), **List** (`BlockList.tsx`, drag to reorder with @dnd-kit: mouse, touch, keyboard).
- Agency block types only (`lib/case-studies/editor-fields.ts`): cover, text, list, flow, video, groups, review; "+ Add block" offers the agency layout's blocks (The brief, a feature journey, See it in action, The result, The team, Built with, Client review). Screenshot fields follow `devicesFor` and are labelled with the exact size (phone 1080 × 2280, laptop 1440 × 900); uploads go through `CloudinaryMediaUpload`.
- Writes (`lib/cms/caseStudyRepository.ts`) use the signed-in browser client, so Row Level Security decides (owners and editors), then `refreshPublicContent` refreshes the public pages. No migration was needed (table from 20261124090000).
- "Start from what the page shows now": when a project has no stored blocks, stores exactly what the page shows (the bundled case study, or the blocks built from the project's fields), so the live page doesn't change until an edit is saved.
- Prompts for an AI agent (`lib/case-studies/agent-prompts.ts`, `AgentPrompts.tsx`): "Draft the case study" (agency layout, "we" voice, outcome headlines, business lines as [placeholders] unless real, no diagrams) and "Screenshots" (exact sizes and file names for the project's devices).
- `hasCaseStudy` lives in `lib/case-studies/data-rules.ts` (shared by the site and the admin).

### Launch preparation (Phase 7, Nov 2026)

- **Journeys without screenshots** (`components/case-study/FlowJourney.tsx`): on the public page a journey with no images is a numbered list (`StepList`); once a step has an image the zigzag frames return, and a step still without one shows a small numbered marker. The admin editor passes `editor` → `emptyFrames` and keeps the empty numbered devices.
- **Share images**: `lib/og.tsx` (next/og, fonts in `assets/fonts`: Fraunces 700 + italic, Outfit 400, JetBrains Mono 500; BBW mark from `public/logos/bbw-icon.svg`). `app/opengraph-image.tsx` + `twitter-image.tsx` (homepage, the site's own words) and `app/work/[slug]/opengraph-image.tsx` + `twitter-image.tsx` (name, tagline, the logo on its accent colour or the card image; Cloudinary images fetched as PNG/JPEG, never failing the card). Keep literal paths in `readFile(join(process.cwd(), '…'))` (a variadic helper makes Turbopack trace the whole project).
- **SEO**: `app/sitemap.ts` (homepage, every live case study, privacy), `app/robots.ts` (disallows /admin, /cms, /dev, /diagrams); canonicals per page on `SITE_URL` (homepage's in `app/page.tsx`); Organization + WebSite JSON-LD on the homepage. `public/robots.txt` and `public/sitemap.xml` removed.
- **Security headers** in `next.config.ts` `headers()`: CSP (Supabase from the env, Cloudinary, *.sentry.io, youtube-nocookie frames, any https image/video; frame-ancestors 'self' for the admin's phone preview), HSTS, nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy, Permissions-Policy, COOP; X-Robots-Tag noindex on /admin and /dev. **Adding a new external service means adding it to the CSP.** /dev/* pages 404 in production.
- **Performance**: the live 3D logo (three.js) loads on the first interaction (mouse move, scroll, key) or 6 s after load (`useHeroStart.ts`); the still render shows until then. Cloudinary images go through `sizedImage()` (`lib/cloudinary.ts`: f_auto, q_auto, width cap). Sentry loads on the first interaction or 10 s after load (`instrumentation-client.ts`). Favicon PNG fallback is `public/logos/bbw-icon-192.png` (+ apple-touch-icon), not the 806 KB bbwlogo.png (it delayed every page's first load).
- **Contrast**: the dark theme's `--bbw-muted` is `#8A8A87` (was `#6B6B68`, 3.7:1 on the background; now 5.1–5.75:1 on every dark surface), approved by the owner. The blue buttons (white on #2979FF, 4.0:1) and fonts stay as they are, by the owner's choice.
- **Keyboard**: `components/ui/useDialogFocus.ts` moves focus into a modal, traps Tab, returns focus on close (contact form, cookie preferences); Escape closes the mobile menu.
- Lighthouse on this machine needs Chrome for Testing (the installed Chrome 158 gives NO_NAVSTART) and, when the CPU benchmark is under ~800, `--throttling.cpuSlowdownMultiplier=1` per Lighthouse's guidance. Verify real scores on PageSpeed Insights after deploying.
- `vercel.json` sets `"framework": "nextjs"`. Launch steps: `docs/LAUNCH.md`.

### Project cards like the portfolio (Dec 2026)

- **Two screenshots per project:** `card_image_url` is the website screenshot (laptop card; 1440 × 900); `app_image_url` (migration 20261219090000, additive; copies card_image_url for mobile/PWA projects) is the app screenshot (phone card; 1080 × 2280). Either may be an image or a short muted MP4/WebM. Admin: "Website screenshot (laptop card)" (website and combined types) and "App screenshot (phone card)" (app, PWA and combined), with `CloudinaryMediaUpload assetType="image-or-video"` (the file decides image or video). "Project logo" is for share images only.
- **Logos are never on the cards** (LogoCover and ProjectPreview removed; `lib/logo-cover.ts` stays for the share images).
- **Selected work**: two tabs like the portfolio, **Websites** (laptop cards) then **Mobile apps** (phone cards), no "All"; a website + app project gets one card in each. `WorkCard` takes `device`; the screen is `components/projects/CardScreen.tsx` (image via `sizedImage`, lazy; MP4/WebM via `CardLoop.tsx`: loads near the screen, plays only on screen, first frame still with reduced motion; no screenshot → `DrawnScreen`).
- **What we've built** (intro panel 2): the laptop (website screenshot) for website and combined types, the phone (app screenshot) for apps and PWAs, sized by the image area's height; still hidden on phone-sized slides.

### Packages, WhatsApp, installable app and push (Dec 2026)

- **Packages** (migration 20261220090000, table `service_packages`: name, description, items jsonb, price text as typed, button_text/button_link, sort_order, is_published default false; RLS: public reads visible, CMS editors write). Admin → **Packages** (`components/admin/PackagesManager.tsx`: add, edit, delete, ↑/↓, Show/Hide; `lib/cms/packagesRepository.ts`). Homepage: `components/sections/PackagesSection.tsx` after Our Work, only when at least one package is visible; nothing bundled. Wording approved by the owner ("Packages" / "Pick a starting point." / intro). A package's button: its link if set, else WhatsApp with "Hello BBW Tech, I'm interested in the [name] package.", else the Start a Project form.
- **WhatsApp**: the number is Admin → Company details → WhatsApp number (`company_details.whatsapp`). `lib/whatsapp.ts` turns Nigerian local numbers (0XXXXXXXXXX) into 234…, keeps +/00 country codes, returns null (no button) when empty. "Chat on WhatsApp" (`components/ui/WhatsAppButton.tsx`) in the hero (own row on phones) and the final contact section; intro panel 3's tile uses the same link.
- **Installable**: `app/manifest.ts` (icons `public/logos/bbw-icon-192/512.png`, maskable 512), `appleWebApp` in the layout, `public/sw.js` (no offline caching; push + notification click → /admin?tab=enquiries), registered in production by `components/pwa/ServiceWorkerRegister.tsx`; `/sw.js` is served no-cache.
- **Push for new enquiries**: table `push_subscriptions` (own rows, CMS editors). Admin → Enquiries → "Notifications on this device" (`EnquiryNotifications.tsx`: turn on/off per device, Send a test). VAPID keys: `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (browser, Vercel env) and the private key, which lives only in `.env.local` and the Supabase function secrets (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`). `supabase/functions/_shared/push.ts` (npm:web-push 3.6.7) is called by `submit-enquiry` after saving (never fails the enquiry) and by `push-test` (verify_jwt). iPhone/iPad: only in the installed app (Add to Home Screen). Enquiries sent to BBWFlow (when it's configured) don't go through submit-enquiry, so they don't push.
- Admin opens a tab from `/admin?tab=<id>`.

### SEO and Google Analytics (Dec 2026)

- `lib/seo.ts`: homepage title (`HOME_TITLE`, absolute) and description (`HOME_DESCRIPTION`), `shareMeta()` (full Open Graph + X card for pages without their own share image: a page that sets openGraph drops the root image unless it sends it again), and the JSON-LD: homepage Organization (Ibadan address from Company details, contact point from the WhatsApp number and email, social profiles, parent BBW Multi-Skills Ltd and its founder, services as an OfferCatalog from `SERVICES`) + WebSite; case studies Article + BreadcrumbList. Case study titles: "<name> · Case study".
- `/llms.txt` (`app/llms.txt/route.ts`): plain summary for AI tools from the content (tag `content`), placeholders left out.
- Headings with a `<br />` need `{' '}` before it, or Google and screen readers read the words joined ("businessstuck").
- **Google Analytics 4**: `components/privacy/GoogleAnalytics.tsx` (in HomeShell) loads gtag only when the cookie banner's **Analytics** choice is on, never in a frame; turning it off clears the _ga cookies and reloads. Off until `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set (`lib/analytics.ts`: `GA_ID`, `track()`); a sent consultation request sends `generate_lead`. CSP allows googletagmanager.com and *.google-analytics.com / *.analytics.google.com. `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` adds Search Console's HTML tag.

### Other

