alter table public.cm_employees
  alter column password set default 'Tuba20230110';

update public.cm_employees
set password = 'Tuba20230110'
where password = 'Tuba2023';
