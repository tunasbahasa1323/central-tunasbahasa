create or replace function public.generate_cm_customer_code()
returns trigger
language plpgsql
as $$
declare
  company text := coalesce(nullif(trim(new.first_contact_company), ''), 'CM');
  initials text;
  sequence_number text;
begin
  if position(' ' in company) > 0 then
    initials := upper(left(split_part(company, ' ', 1), 1) || left(split_part(company, ' ', 2), 1));
  else
    initials := upper(left(company, 2));
  end if;

  if tg_op = 'INSERT' and (new.customer_code is null or trim(new.customer_code) = '') then
    sequence_number := lpad(nextval('public.cm_customers_code_seq')::text, 3, '0');
    new.customer_code := sequence_number || '-' || initials || '-' || upper(left(new.id::text, 8));
  elsif tg_op = 'UPDATE' and new.first_contact_company is distinct from old.first_contact_company then
    new.customer_code := split_part(old.customer_code, '-', 1) || '-' || initials || '-' || upper(left(new.id::text, 8));
  end if;

  return new;
end;
$$;

drop trigger if exists cm_customers_generate_code on public.cm_customers;
create trigger cm_customers_generate_code
before insert or update of first_contact_company on public.cm_customers
for each row execute function public.generate_cm_customer_code();

with normalized as (
  select
    id,
    customer_code,
    case
      when position(' ' in coalesce(nullif(trim(first_contact_company), ''), 'CM')) > 0 then
        upper(left(split_part(coalesce(nullif(trim(first_contact_company), ''), 'CM'), ' ', 1), 1)
          || left(split_part(coalesce(nullif(trim(first_contact_company), ''), 'CM'), ' ', 2), 1))
      else upper(left(coalesce(nullif(trim(first_contact_company), ''), 'CM'), 2))
    end as initials
  from public.cm_customers
  where customer_code is not null
)
update public.cm_customers as customer
set customer_code = split_part(normalized.customer_code, '-', 1)
  || '-' || normalized.initials || '-' || upper(left(normalized.id::text, 8))
from normalized
where customer.id = normalized.id;
