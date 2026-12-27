-- Website + app projects whose website is the same product: which device the
-- case study's feature steps open on (the Phone / Desktop toggle). Empty means
-- phone. Additive only: one new column, nothing existing is changed.

alter table public.projects
  add column if not exists journey_start text
    check (journey_start in ('phone', 'desktop'));
