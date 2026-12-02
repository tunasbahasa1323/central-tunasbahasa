do $$
begin
  if to_regclass('public.cm_customers') is null and to_regclass('public.tu_customers') is not null then
    alter table public.tu_customers rename to cm_customers;
  end if;
end $$;

alter index if exists public.tu_customers_name_idx rename to cm_customers_name_idx;
alter index if exists public.tu_customers_customer_type_idx rename to cm_customers_customer_type_idx;
alter index if exists public.tu_customers_customer_code_key rename to cm_customers_customer_code_key;

alter table if exists public.cm_customers enable row level security;
