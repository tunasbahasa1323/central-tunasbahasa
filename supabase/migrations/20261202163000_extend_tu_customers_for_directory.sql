do $$
begin
  if to_regclass('public.cm_customers') is null then
    if to_regclass('public.tu_customers') is not null then
      alter table public.tu_customers rename to cm_customers;
    else
      create table public.cm_customers (
        id uuid primary key default gen_random_uuid(),
        name text not null,
        phone text not null,
        email text not null default '',
        address text not null default '',
        rt_rw text not null default '',
        village text not null default '',
        district text not null default '',
        city text not null default '',
        province text not null default '',
        postal_code text not null default '',
        source text not null default '',
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );
    end if;
  end if;
end $$;

alter table public.cm_customers
  add column if not exists customer_code text unique,
  add column if not exists customer_type text not null default 'Individu' check (customer_type in ('Individu', 'Perusahaan', 'Institusi')),
  add column if not exists country text not null default 'Indonesia',
  add column if not exists rt text not null default '',
  add column if not exists rw text not null default '',
  add column if not exists lead_source text not null default '',
  add column if not exists first_contact_company text not null default '',
  add column if not exists relationships text[] not null default '{}';

alter table public.cm_customers enable row level security;

drop policy if exists "Prototype can read customer directory" on public.cm_customers;
drop policy if exists "Prototype can manage customer directory" on public.cm_customers;
create policy "Prototype can read customer directory"
  on public.cm_customers for select to anon, authenticated using (true);
create policy "Prototype can manage customer directory"
  on public.cm_customers for all to anon, authenticated using (true) with check (true);

create index if not exists cm_customers_name_idx on public.cm_customers (name);
create index if not exists cm_customers_customer_type_idx on public.cm_customers (customer_type);
