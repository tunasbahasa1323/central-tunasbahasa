alter table public.cm_employees
  alter column nik drop not null,
  add column if not exists kewarganegaraan text check (kewarganegaraan in ('WNI', 'WNA')),
  add column if not exists jenis_identitas text check (jenis_identitas in ('KTP', 'Paspor')),
  add column if not exists nomor_paspor text,
  add column if not exists status_pernikahan text,
  add column if not exists agama text,
  add column if not exists email_pribadi text,
  add column if not exists email_perusahaan text,
  add column if not exists negara text,
  add column if not exists provinsi text,
  add column if not exists kabupaten_kota text,
  add column if not exists kecamatan text,
  add column if not exists kelurahan_desa text,
  add column if not exists rt_rw text,
  add column if not exists kode_pos text,
  add column if not exists dokumen_ktp text;

update public.cm_employees
set email_pribadi = email
where email_pribadi is null and email is not null;

update public.cm_employees
set kewarganegaraan = 'WNI', jenis_identitas = 'KTP'
where kewarganegaraan is null;
