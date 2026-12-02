alter table public.cm_customers
  add column if not exists customer_code text;

create unique index if not exists cm_customers_customer_code_uidx
  on public.cm_customers (customer_code)
  where customer_code is not null;

with numbered as (
  select
    id,
    row_number() over (order by created_at asc, id asc) as sequence_number,
    case
      when position(' ' in coalesce(nullif(trim(first_contact_company), ''), 'CM')) > 0 then
        upper(left(split_part(coalesce(nullif(trim(first_contact_company), ''), 'CM'), ' ', 1), 1)
          || left(split_part(coalesce(nullif(trim(first_contact_company), ''), 'CM'), ' ', 2), 1))
      else upper(left(coalesce(nullif(trim(first_contact_company), ''), 'CM'), 2))
    end as initials
  from public.cm_customers
)
update public.cm_customers as customer
set customer_code = lpad(numbered.sequence_number::text, 3, '0')
  || '-' || numbered.initials || '-' || upper(left(numbered.id::text, 8))
from numbered
where customer.id = numbered.id
  and (customer.customer_code is null or trim(customer.customer_code) = '');

create sequence if not exists public.cm_customers_code_seq;
select setval(
  'public.cm_customers_code_seq',
  coalesce((select max(split_part(customer_code::text, '-'::text, 1)::bigint) from public.cm_customers where split_part(customer_code::text, '-'::text, 1) ~ '^[0-9]+$'), 0),
  true
);

create or replace function public.generate_cm_customer_code()
returns trigger
language plpgsql
as $$
declare
  company text := coalesce(nullif(trim(new.first_contact_company), ''), 'CM');
  initials text;
begin
  if new.customer_code is null or trim(new.customer_code) = '' then
    if position(' ' in company) > 0 then
      initials := upper(left(split_part(company, ' ', 1), 1) || left(split_part(company, ' ', 2), 1));
    else
      initials := upper(left(company, 2));
    end if;
    new.customer_code := lpad(nextval('public.cm_customers_code_seq')::text, 3, '0')
      || '-' || initials || '-' || upper(left(new.id::text, 8));
  end if;
  return new;
end;
$$;

drop trigger if exists cm_customers_generate_code on public.cm_customers;
create trigger cm_customers_generate_code
before insert on public.cm_customers
for each row execute function public.generate_cm_customer_code();
