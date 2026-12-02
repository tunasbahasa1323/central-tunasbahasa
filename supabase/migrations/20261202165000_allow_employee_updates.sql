drop policy if exists "Prototype can update employees" on public.cm_employees;

create policy "Prototype can update employees"
  on public.cm_employees for update to anon, authenticated
  using (true)
  with check (true);
