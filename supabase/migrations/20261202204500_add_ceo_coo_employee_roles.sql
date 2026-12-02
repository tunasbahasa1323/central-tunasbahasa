alter table public.cm_employees
  drop constraint if exists cm_employees_role_check;

alter table public.cm_employees
  add constraint cm_employees_role_check
  check (role in ('superadmin', 'manager', 'ceo', 'coo', 'staff'));

update public.cm_employees
set role = 'ceo'
where lower(trim(nama_lengkap)) = lower('Windi Alfira BR Sinuhaji');

update public.cm_employees
set role = 'coo'
where lower(trim(nama_lengkap)) = lower('M Galih Rakasiwi');
