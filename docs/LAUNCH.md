# Launch day: bbwtechinnovation.com on Next.js

The new site is on the `nextjs` branch. The live site is the Vite build on `main`. Launching means merging `nextjs` into `main` after Vercel is set up for Next.js. BBWFlow is **not** launching now, so its two settings stay unset and "Start a project" enquiries go to Supabase (Admin → Enquiries) and the usual email, as today.

Allow about an hour. Do the steps in order. Nothing changes for visitors until step 4.

---

## 1. Before you start (the day before is fine)

- [ ] **Database backup.** All migrations for the new site are already applied, so launching changes nothing in the database. Take a fresh `pg_dump` anyway, as you did before the migrations.
- [ ] **Commits are pushed.** `git status` on `nextjs` is clean and `git push origin nextjs` is done.
- [ ] **Note the current production deployment.** Vercel → the project → **Deployments**. The top deployment marked **Production** is the live Vite site. Write down its URL or time. It's what you roll back to (step 6).

## 2. Vercel settings

Vercel → the project → **Settings**.

### Environment variables (Settings → Environment Variables)

Add these for **Production** and **Preview** (copy the values from the existing `VITE_*` ones):

| Add (new name) | Value from (old name) | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `VITE_SUPABASE_URL` | same value |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `VITE_SUPABASE_PUBLISHABLE_KEY` | same value |
| `NEXT_PUBLIC_SENTRY_DSN` | `VITE_SENTRY_DSN` | same value (optional) |
| `NEXT_PUBLIC_SITE_URL` | n/a | `https://bbwtechinnovation.com`, **Production only** |

- **Leave `BBWFLOW_API_URL` and `BBWFLOW_INTAKE_KEY` unset.** Enquiries then use the Supabase fallback.
- **Keep the old `VITE_*` variables** until the new site has run well for a week. The old site needs them if you ever rebuild it. Delete them after that.

### Framework Preset (Settings → Build and Deployment)

- **Framework Preset:** change from **Vite** to **Next.js**. (The new `vercel.json` already says `"framework": "nextjs"`, so the `nextjs` branch builds as Next.js either way. Changing the preset keeps the dashboard honest.)
- **Build Command, Output Directory, Install Command:** turn **off** any override switches so they use the Next.js defaults. An old `dist` output directory override breaks the Next.js build.
- **Node.js Version:** **22.x** (Next.js 16 needs 20.9 or newer).

Save. This doesn't redeploy the live site.

## 3. Test the preview first

- [ ] Vercel → **Deployments** → **Redeploy** the latest `nextjs` branch deployment, so it builds with the new variables. Wait for **Ready**.
- [ ] Open its preview URL and run the checks in step 5 on it (skip the domain-only ones). If anything fails, stop here. Nothing has changed for visitors.

## 4. Supabase settings, then merge

### Supabase (Dashboard → Authentication → URL Configuration)

- **Site URL:** `https://bbwtechinnovation.com`
- **Redirect URLs**, add:
  - `https://bbwtechinnovation.com/admin/**`
  - your Vercel preview pattern, e.g. `https://*-<your-team>.vercel.app/**` (so the admin works on previews)

The admin's invite, password reset, email confirmation and email change all use the code typed into the page (`/admin/accept-invite`, `/admin/reset-password`, `/admin/confirm-email`, Admin → Account), not a link. Check **Authentication → Email Templates** still show the code (`{{ .Token }}`) in the Invite, Reset password, Confirm signup and Change email templates. Any link in them goes to the Site URL above.

### Merge `nextjs` into `main`

```
git checkout main
git pull origin main
git merge --no-ff nextjs -m "Launch the Next.js site"
git push origin main
```

Vercel builds `main` and makes it the production deployment (about 2–4 minutes). Watch it in **Deployments**. When it says **Ready**, the new site is live on bbwtechinnovation.com.

## 5. Test right after (about 15 minutes)

On your phone and a desktop browser, ideally in a private window:

- [ ] **Homepage:** the 3D logo on desktop (still logo on phone), the intro slides (scroll and swipe), Our Work tabs, light/dark toggle (reload: it remembers only if you accepted preference cookies).
- [ ] **Case studies:** open every project from Our Work. Journeys without screenshots show as a numbered list; "Next project" works; `/work/does-not-exist` shows the 404 page.
- [ ] **Start a project:** send one real test enquiry (name it "TEST"). It shows the normal thank-you, appears in **Admin → Enquiries (archive & fallback)**, and the email arrives. Then mark it handled.
- [ ] **Admin:** sign in at `/admin` (and `/cms` redirects there). Open a project's **Case study**, open the **Phone** view, upload an image, and save a small change; the live page shows it.
- [ ] **Password reset:** `/admin/reset-password` with your email; the code arrives and works.
- [ ] **SEO files:** `https://bbwtechinnovation.com/sitemap.xml` lists the homepage, privacy and every case study; `/robots.txt` disallows `/admin` and `/dev`.
- [ ] **Share images:** paste the homepage and one case study URL into <https://www.opengraph.xyz> (or LinkedIn's Post Inspector / Facebook's Sharing Debugger, which also refresh their caches). Each shows its BBW card.
- [ ] **Headers:** <https://securityheaders.com/?q=bbwtechinnovation.com> shows the security headers (expect an A).
- [ ] **Speed:** <https://pagespeed.web.dev> for the homepage and one case study, mobile and desktop. Note the scores.
- [ ] **Search Console** (if set up): submit `https://bbwtechinnovation.com/sitemap.xml`.
- [ ] **Sentry** (if set): no new errors after a few minutes of browsing.

## 6. If something is wrong: roll back

**Fast (seconds, no rebuild):** Vercel → **Deployments** → the old production deployment you noted in step 1 → **⋯** → **Instant Rollback** (or **Promote to Production**). bbwtechinnovation.com serves the old Vite site again at once; its build already has its own `VITE_*` values, so the environment changes don't affect it.

Then, so the next push to `main` doesn't bring the broken version back:

```
git checkout main
git revert -m 1 <merge-commit-sha>
git push origin main
```

(`git log --oneline -3` shows the merge commit's SHA.) Before that push, set the Framework Preset back to **Vite** and the Output Directory to `dist`, so `main` builds as the old site again.

Nothing in the database needs undoing: the new site's migrations only added columns and a table that the old site ignores.

## 7. After a calm week

- [ ] Delete the old `VITE_*` environment variables in Vercel.
- [ ] Delete the `nextjs` branch (`git push origin --delete nextjs`) once you no longer need it.
- [ ] When BBWFlow launches: set `BBWFLOW_API_URL` and `BBWFLOW_INTAKE_KEY` (Production, server only, never `NEXT_PUBLIC_`) and redeploy. "Start a project" then goes to BBWFlow, and the Supabase fallback catches anything that fails.
