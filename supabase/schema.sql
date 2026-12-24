-- Servora v1 schema — Supabase Postgres
-- Tenants → outlets → service points / menu / orders. Guests never touch
-- tables directly (service-role server routes mediate); staff authenticate
-- and RLS scopes every row to their tenant.

-- ───────────────────────── tables ─────────────────────────

create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  trading_name text not null,
  status text not null default 'TRIAL',
  city text,
  phone text,
  plan text not null default 'pilot',
  created_at timestamptz not null default now()
);

create table if not exists tenant_members (
  tenant_id uuid not null references tenants on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'OWNER',
  full_name text,
  primary key (tenant_id, user_id)
);

create table if not exists outlets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants on delete cascade,
  name text not null,
  type text not null default 'RESTAURANT',
  city text,
  address text,
  phone text,
  status text not null default 'OPEN',
  accepting_orders boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists service_points (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references outlets on delete cascade,
  type text not null default 'TABLE',
  label text not null,
  seats int not null default 4,
  qr_token text unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists service_points_outlet_idx on service_points (outlet_id);
create index if not exists service_points_token_idx on service_points (qr_token);

create table if not exists menu_categories (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references outlets on delete cascade,
  name text not null,
  sort_order int not null default 0,
  published boolean not null default true
);
create index if not exists menu_categories_outlet_idx on menu_categories (outlet_id);

create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references outlets on delete cascade,
  category_id uuid not null references menu_categories on delete cascade,
  name text not null,
  description text not null default '',
  price_paise int not null check (price_paise >= 0),
  dietary text not null default 'VEG',
  image_path text,
  popular boolean not null default false,
  available boolean not null default true,
  sold_out boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists menu_items_outlet_idx on menu_items (outlet_id);
create index if not exists menu_items_category_idx on menu_items (category_id);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references outlets on delete cascade,
  point_id uuid references service_points on delete set null,
  point_label text not null,
  number text not null,
  public_token text unique not null,
  status text not null default 'PLACED',
  payment_method text not null default 'PAY_AT_COUNTER',
  payment_status text not null default 'PENDING',
  lines jsonb not null,
  subtotal_paise int not null,
  tax_paise int not null,
  total_paise int not null,
  guest_name text,
  placed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_outlet_idx on orders (outlet_id, placed_at desc);
create index if not exists orders_token_idx on orders (public_token);

-- daily order sequence per outlet
create table if not exists order_counters (
  outlet_id uuid not null references outlets on delete cascade,
  day date not null,
  seq int not null default 0,
  primary key (outlet_id, day)
);

-- ───────────────────────── helpers ─────────────────────────

-- membership check used throughout RLS (security definer avoids recursion)
create or replace function public.is_tenant_member(t uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from tenant_members m
    where m.tenant_id = t and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_outlet_member(o uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from outlets x
    where x.id = o and public.is_tenant_member(x.tenant_id)
  );
$$;

-- atomic order number: "#1023" style, per outlet per day
create or replace function public.next_order_number(o uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  insert into order_counters (outlet_id, day, seq)
  values (o, current_date, 1)
  on conflict (outlet_id, day)
  do update set seq = order_counters.seq + 1
  returning seq into n;
  return '#' || (1000 + n)::text;
end;
$$;


-- atomic first-login provisioning — security definer sidesteps the RLS
-- chicken-and-egg (a fresh tenant can't pass is_tenant_member SELECT yet,
-- and INSERT…RETURNING requires it), and is idempotent per user.
create or replace function public.provision_tenant(
  p_slug text, p_trading_name text, p_city text,
  p_outlet_name text, p_owner_name text,
  p_phone text default null, p_plan text default 'pilot'
) returns uuid
language plpgsql security definer
set search_path = public
as $$
declare
  v_tenant uuid;
  v_existing uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;

  select tenant_id into v_existing from tenant_members where user_id = auth.uid() limit 1;
  if v_existing is not null then return v_existing; end if;

  insert into tenants (slug, trading_name, city, phone, plan) values (p_slug, p_trading_name, p_city, p_phone, coalesce(p_plan, 'pilot')) returning id into v_tenant;
  insert into tenant_members (tenant_id, user_id, role, full_name) values (v_tenant, auth.uid(), 'OWNER', p_owner_name);
  insert into outlets (tenant_id, name, city) values (v_tenant, p_outlet_name, p_city);
  return v_tenant;
end;
$$;

-- ───────────────────────── RLS ─────────────────────────

-- idempotent re-runs: policies are dropped before re-creation
drop policy if exists tenants_member_select on tenants;
drop policy if exists tenants_member_update on tenants;
drop policy if exists tenants_auth_insert on tenants;
drop policy if exists members_select on tenant_members;
drop policy if exists members_insert_self on tenant_members;
drop policy if exists members_update on tenant_members;
drop policy if exists members_delete on tenant_members;
drop policy if exists outlets_select on outlets;
drop policy if exists outlets_insert on outlets;
drop policy if exists outlets_update on outlets;
drop policy if exists outlets_delete on outlets;
drop policy if exists points_select on service_points;
drop policy if exists points_insert on service_points;
drop policy if exists points_update on service_points;
drop policy if exists points_delete on service_points;
drop policy if exists categories_select on menu_categories;
drop policy if exists categories_insert on menu_categories;
drop policy if exists categories_update on menu_categories;
drop policy if exists categories_delete on menu_categories;
drop policy if exists items_select on menu_items;
drop policy if exists items_insert on menu_items;
drop policy if exists items_update on menu_items;
drop policy if exists items_delete on menu_items;
drop policy if exists orders_select on orders;
drop policy if exists orders_update on orders;
drop policy if exists orders_delete on orders;
drop policy if exists counters_select on order_counters;
drop policy if exists menu_images_public_read on storage.objects;
drop policy if exists menu_images_auth_write on storage.objects;
drop policy if exists menu_images_auth_update on storage.objects;
drop policy if exists menu_images_auth_delete on storage.objects;


alter table tenants enable row level security;
alter table tenant_members enable row level security;
alter table outlets enable row level security;
alter table service_points enable row level security;
alter table menu_categories enable row level security;
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table order_counters enable row level security;

-- tenants: members only
create policy tenants_member_select on tenants for select using (public.is_tenant_member(id));
create policy tenants_member_update on tenants for update using (public.is_tenant_member(id));
-- insert allowed for any authenticated user (they create their own tenant at signup)
create policy tenants_auth_insert on tenants for insert with check (auth.uid() is not null);

-- members: visible within the tenant; a user can always see/insert their own row
create policy members_select on tenant_members for select using (public.is_tenant_member(tenant_id) or user_id = auth.uid());
create policy members_insert_self on tenant_members for insert with check (user_id = auth.uid());
create policy members_update on tenant_members for update using (public.is_tenant_member(tenant_id));
create policy members_delete on tenant_members for delete using (public.is_tenant_member(tenant_id));

-- outlets
create policy outlets_select on outlets for select using (public.is_tenant_member(tenant_id));
create policy outlets_insert on outlets for insert with check (public.is_tenant_member(tenant_id));
create policy outlets_update on outlets for update using (public.is_tenant_member(tenant_id));
create policy outlets_delete on outlets for delete using (public.is_tenant_member(tenant_id));

-- service points
create policy points_select on service_points for select using (public.is_outlet_member(outlet_id));
create policy points_insert on service_points for insert with check (public.is_outlet_member(outlet_id));
create policy points_update on service_points for update using (public.is_outlet_member(outlet_id));
create policy points_delete on service_points for delete using (public.is_outlet_member(outlet_id));

-- categories
create policy categories_select on menu_categories for select using (public.is_outlet_member(outlet_id));
create policy categories_insert on menu_categories for insert with check (public.is_outlet_member(outlet_id));
create policy categories_update on menu_categories for update using (public.is_outlet_member(outlet_id));
create policy categories_delete on menu_categories for delete using (public.is_outlet_member(outlet_id));

-- items
create policy items_select on menu_items for select using (public.is_outlet_member(outlet_id));
create policy items_insert on menu_items for insert with check (public.is_outlet_member(outlet_id));
create policy items_update on menu_items for update using (public.is_outlet_member(outlet_id));
create policy items_delete on menu_items for delete using (public.is_outlet_member(outlet_id));

-- orders: staff read+advance within their tenant; creation happens via
-- service role only (guests never hold a direct insert path)
create policy orders_select on orders for select using (public.is_outlet_member(outlet_id));
create policy orders_update on orders for update using (public.is_outlet_member(outlet_id));
create policy orders_delete on orders for delete using (public.is_outlet_member(outlet_id));

create policy counters_select on order_counters for select using (public.is_outlet_member(outlet_id));

-- ───────────────────────── realtime ─────────────────────────

do $$
begin
  alter publication supabase_realtime add table orders;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table menu_items;
exception when duplicate_object then null;
end $$;

-- ───────────────────────── storage ─────────────────────────

insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

create policy menu_images_public_read on storage.objects
  for select using (bucket_id = 'menu-images');
create policy menu_images_auth_write on storage.objects
  for insert with check (bucket_id = 'menu-images' and auth.uid() is not null);
create policy menu_images_auth_update on storage.objects
  for update using (bucket_id = 'menu-images' and auth.uid() is not null);
create policy menu_images_auth_delete on storage.objects
  for delete using (bucket_id = 'menu-images' and auth.uid() is not null);

-- ───────────────────────── API role grants ─────────────────────────
-- RLS scopes rows, but the API roles first need table-level privileges.
-- service_role bypasses RLS by design; authenticated is row-scoped by the
-- policies above; anon gets nothing (guests are mediated by service role).

grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on all functions in schema public to authenticated;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated, service_role;
