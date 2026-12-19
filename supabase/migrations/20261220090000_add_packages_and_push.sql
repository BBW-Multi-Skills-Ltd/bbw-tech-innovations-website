-- Packages (pricing) for the homepage, and devices that get a push
-- notification when a new enquiry arrives. Additive only: two new tables,
-- their triggers, policies and grants. Nothing existing is changed.
-- Safe to run twice (if not exists / drop policy if exists before create).

-- Packages ---------------------------------------------------------------------
-- Managed in Admin → Packages. New packages start hidden; the homepage shows
-- the section only when at least one package is visible.
create table if not exists public.service_packages (
  id uuid primary key default extensions.gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  description text not null default '',
  -- What's included: a JSON array of strings.
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  price text not null default '',
  -- Empty: the button opens WhatsApp with a message naming the package.
  button_text text,
  button_link text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists service_packages_public_order_idx
  on public.service_packages (is_published, sort_order);

drop trigger if exists service_packages_set_updated_at on public.service_packages;
create trigger service_packages_set_updated_at before update on public.service_packages
for each row execute function public.set_updated_at();

alter table public.service_packages enable row level security;

grant select on public.service_packages to anon, authenticated;
grant insert, update, delete on public.service_packages to authenticated;

drop policy if exists "Visible packages are publicly readable" on public.service_packages;
create policy "Visible packages are publicly readable"
on public.service_packages for select to anon, authenticated
using (is_published = true);

drop policy if exists "CMS editors manage packages" on public.service_packages;
create policy "CMS editors manage packages"
on public.service_packages for all to authenticated
using (public.is_cms_editor())
with check (public.is_cms_editor());

-- Push subscriptions ---------------------------------------------------------------
-- One row per device (browser) that turned on enquiry notifications in
-- Admin → Enquiries. Each CMS editor sees and manages only their own devices;
-- the submit-enquiry edge function (service role) reads them all to send.
create table if not exists public.push_subscriptions (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

drop trigger if exists push_subscriptions_set_updated_at on public.push_subscriptions;
create trigger push_subscriptions_set_updated_at before update on public.push_subscriptions
for each row execute function public.set_updated_at();

alter table public.push_subscriptions enable row level security;

grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant select, delete on public.push_subscriptions to service_role;

drop policy if exists "CMS editors manage their own push devices" on public.push_subscriptions;
create policy "CMS editors manage their own push devices"
on public.push_subscriptions for all to authenticated
using (user_id = auth.uid() and public.is_cms_editor())
with check (user_id = auth.uid() and public.is_cms_editor());
