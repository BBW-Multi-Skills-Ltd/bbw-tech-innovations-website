-- Project cards like the portfolio's: a laptop card with the website
-- screenshot and a phone card with the app screenshot. card_image_url stays
-- and is the website (laptop) screenshot; app_image_url is new and holds the
-- app (phone) screenshot. Both may be an image or a short muted MP4/WebM.
--
-- Additive only: one new nullable column. Nothing is dropped, renamed or
-- cleared; the live site (main) never reads the new column.
-- Safe to run twice: the column is added only if missing, and the copy only
-- fills rows whose app_image_url is still empty.

alter table public.projects
  add column if not exists app_image_url text;

-- Existing app-only projects (mobile app or PWA) used card_image_url for their
-- phone screenshot: copy it into the new column. card_image_url is kept, as
-- case study covers and share images still read it. Rows without a
-- project_type fall back to the legacy kind, as the site does.
update public.projects
set app_image_url = card_image_url
where app_image_url is null
  and nullif(btrim(card_image_url), '') is not null
  and (
    project_type in ('mobile', 'pwa')
    or (project_type is null and kind = 'app')
  );
