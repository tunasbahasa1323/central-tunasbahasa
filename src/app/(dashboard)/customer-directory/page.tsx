"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Filter,
  Mail,
  Pencil,
  MapPin,
  Phone,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Customer = {
  id: string;
  customerCode: string;
  inputDate: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  rt: string;
  rw: string;
  village: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  type: string;
  firstSeen: string;
  updated: string;
  leadSource: string;
  firstContactCompany: string;
  relationships: string[];
};
const controlClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30";
function properText(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .toLowerCase()
    .replace(
      /(^|[\\s'-])([a-zà-ÿ])/g,
      (_, separator, character) => `${separator}${character.toUpperCase()}`,
    );
}
function shortGroupId(id: string, company: string, number: number, inputDate?: string) {
  const words = company.trim().split(/\s+/).filter(Boolean);
  const initials = words.length > 1 ? words.map((word) => word[0]).join("") : words[0]?.slice(0, 2) || "CM";
  const datePart = inputDate ? inputDate.replace(/-/g, "").slice(0, 8) : "00000000";
  return `${String(number).padStart(3, "0")}-${initials.toUpperCase()}-${datePart}`;
}
function formatPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7, 11)]
    .filter(Boolean)
    .join("-");
}
function PhoneField({ initialValue = "" }: { initialValue?: string }) {
  const [countryCode, setCountryCode] = useState(() => initialValue.match(/^\+?(\d{1,4})\s/)?.[1] ?? "62");
  const [number, setNumber] = useState(() => initialValue.replace(/^\+?\d{1,4}\s*/, ""));
  const formatted = formatPhoneNumber(number);
  return (
    <label className="space-y-1.5 text-sm">
      <span className="font-medium">Nomor HP utama</span>
      <div className="flex gap-2">
        <div className="flex h-10 w-20 shrink-0 items-center rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
          <span className="mr-1 text-muted-foreground">+</span>
          <input
            aria-label="Kode negara nomor HP"
            value={countryCode}
            onChange={(event) =>
              setCountryCode(event.target.value.replace(/\D/g, "").slice(0, 4))
            }
            className="w-full bg-transparent outline-none"
            inputMode="numeric"
          />
        </div>
        <input
          required
          name="phone"
          value={formatted ? `${countryCode || "62"} ${formatted}` : ""}
          onChange={(event) => setNumber(event.target.value)}
          className={controlClass}
          placeholder="123-1234-1234"
          inputMode="numeric"
        />
      </div>
    </label>
  );
}
function EmailField({ initialValue = "" }: { initialValue?: string }) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState("");
  const validate = (nextValue: string) => {
    const valid = !nextValue || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextValue);
    setError(
      valid ? "" : "Masukkan alamat email yang valid, contoh: nama@email.com",
    );
  };
  return (
    <label className="space-y-1.5 text-sm">
      <span className="font-medium">Alamat email</span>
      <input
        type="email"
        name="email"
        autoComplete="email"
        required={false}
        value={value}
        pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
        onChange={(event) => {
          const nextValue = event.target.value.toLowerCase();
          setValue(nextValue);
          validate(nextValue);
        }}
        onBlur={() => validate(value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "customer-email-error" : undefined}
        className={`${controlClass} lowercase ${error ? "border-destructive focus:border-destructive focus:ring-destructive/20" : ""}`}
        placeholder="nama@email.com"
      />
      {error && (
        <p id="customer-email-error" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </label>
  );
}
type RegionOption = { code: string; name: string };
const provinces: RegionOption[] = [
  ["11", "Aceh"],
  ["12", "Sumatera Utara"],
  ["13", "Sumatera Barat"],
  ["14", "Riau"],
  ["15", "Jambi"],
  ["16", "Sumatera Selatan"],
  ["17", "Bengkulu"],
  ["18", "Lampung"],
  ["19", "Kepulauan Bangka Belitung"],
  ["21", "Kepulauan Riau"],
  ["31", "DKI Jakarta"],
  ["32", "Jawa Barat"],
  ["33", "Jawa Tengah"],
  ["34", "Daerah Istimewa Yogyakarta"],
  ["35", "Jawa Timur"],
  ["36", "Banten"],
  ["51", "Bali"],
  ["52", "Nusa Tenggara Barat"],
  ["53", "Nusa Tenggara Timur"],
  ["61", "Kalimantan Barat"],
  ["62", "Kalimantan Tengah"],
  ["63", "Kalimantan Selatan"],
  ["64", "Kalimantan Timur"],
  ["65", "Kalimantan Utara"],
  ["71", "Sulawesi Utara"],
  ["72", "Sulawesi Tengah"],
  ["73", "Sulawesi Selatan"],
  ["74", "Sulawesi Tenggara"],
  ["75", "Gorontalo"],
  ["76", "Sulawesi Barat"],
  ["81", "Maluku"],
  ["82", "Maluku Utara"],
  ["91", "Papua Barat"],
  ["92", "Papua Barat Daya"],
  ["93", "Papua"],
  ["94", "Papua Selatan"],
  ["95", "Papua Tengah"],
  ["96", "Papua Pegunungan"],
].map(([code, name]) => ({ code, name }));
function parseRegions(value: unknown): RegionOption[] {
  const html =
    typeof value === "object" && value !== null && "opt" in value
      ? String((value as { opt?: unknown }).opt ?? "")
      : "";
  return Array.from(
    html.matchAll(/<option value='([^']+)'>([^<]+)<\/option>/g),
  ).map((m) => ({ code: m[1], name: m[2].trim() }));
}
function CustomerSearchableSelect({
  label,
  name,
  value,
  options,
  disabled,
  onChange,
  submitValue,
}: {
  label: string;
  name: string;
  value: string;
  options: RegionOption[];
  disabled?: boolean;
  onChange: (value: string) => void;
  submitValue?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.code.toLowerCase() === value.toLowerCase() || option.name.toLowerCase() === value.toLowerCase());
  const filtered = options.filter((option) =>
    option.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  return (
    <label className="space-y-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <div className="relative">
        <input type="hidden" name={name} value={submitValue ?? value} />
        <input
          value={open ? query : (selected?.name ?? "")}
          placeholder={
            disabled
              ? `Pilih ${label.toLowerCase()} sebelumnya`
              : `Pilih atau ketik ${label.toLowerCase()}`
          }
          disabled={disabled}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          className={`${controlClass} pr-9 disabled:cursor-not-allowed disabled:opacity-50`}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
        />
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        {open && !disabled && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10">
            {filtered.length ? (
              filtered.map((option) => (
                <button
                  key={option.code}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(option.code);
                    setQuery("");
                    setOpen(false);
                  }}
                  className="flex w-full rounded-md px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  {option.name}
                </button>
              ))
            ) : (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                Data tidak ditemukan
              </p>
            )}
          </div>
        )}
      </div>
    </label>
  );
}
function CustomerFormSelect({
  label,
  name,
  initialValue,
  options,
}: {
  label: string;
  name: string;
  initialValue: string;
  options: string[];
}) {
  const [value, setValue] = useState(initialValue);
  const selectOptions = options.map((option) => ({
    code: option,
    name: option,
  }));
  return (
    <CustomerSearchableSelect
      label={label}
      name={name}
      value={value}
      options={selectOptions}
      onChange={setValue}
    />
  );
}
function CustomerMultiSelect({
  label,
  name,
  options,
  initialValues = [],
}: {
  label: string;
  name: string;
  options: string[];
  initialValues?: string[];
}) {
  const [values, setValues] = useState<string[]>(initialValues);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.filter((option) => values.includes(option));
  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);
  return (
    <label className="space-y-1.5 text-sm sm:col-span-2">
      <span className="font-medium">{label}</span>
      <div ref={containerRef} className="relative">
        <input type="hidden" name={name} value={values.join(", ")} />
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className={`${controlClass} flex items-center justify-between text-left`}
        >
          <span
            className={
              selected.length ? "text-foreground" : "text-muted-foreground"
            }
          >
            {selected.length
              ? selected.join(", ")
              : `Pilih ${label.toLowerCase()}`}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
        {open && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-lg border border-border bg-popover p-1 shadow-lg ring-1 ring-foreground/10">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() =>
                  setValues((current) =>
                    current.includes(option)
                      ? current.filter((item) => item !== option)
                      : [...current, option],
                  )
                }
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${values.includes(option) ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}
                >
                  {values.includes(option) ? "✓" : ""}
                </span>
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    </label>
  );
}
function CustomerAddressFields({ initialCustomer }: { initialCustomer?: Customer | null }) {
  const countryOptions = ["Indonesia", "Malaysia", "Singapura", "Turki", "Arab Saudi", "Jepang", "Korea Selatan", "Amerika Serikat", "Australia", "Lainnya"].map((name, index) => ({ code: name, name: index === 9 ? "Negara lainnya" : name }));
  const [country, setCountry] = useState(() => countryOptions.find((option) => option.code.toLowerCase() === initialCustomer?.country?.toLowerCase() || option.name.toLowerCase() === initialCustomer?.country?.toLowerCase())?.code ?? initialCustomer?.country ?? "Indonesia");
  const [provinceCode, setProvinceCode] = useState(() => provinces.find((option) => option.name.toLowerCase() === initialCustomer?.province?.toLowerCase() || option.code === initialCustomer?.province)?.code ?? initialCustomer?.province ?? "");
  const [cityCode, setCityCode] = useState(initialCustomer?.city ?? "");
  const [districtCode, setDistrictCode] = useState(initialCustomer?.district ?? "");
  const [cities, setCities] = useState<RegionOption[]>([]);
  const [districts, setDistricts] = useState<RegionOption[]>([]);
  const isIndonesia = country === "Indonesia";
  useEffect(() => {
    if (!isIndonesia || !provinceCode) {
      setCities([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/wilayah?id=${provinceCode}`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          const nextCities = parseRegions(data);
          setCities(nextCities);
          if (initialCustomer?.city) setCityCode(nextCities.find((option) => option.name.toLowerCase() === initialCustomer.city.toLowerCase())?.code ?? initialCustomer.city);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [provinceCode, isIndonesia]);
  useEffect(() => {
    if (!isIndonesia || !cityCode) {
      setDistricts([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/wilayah?id=${cityCode}`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          const nextDistricts = parseRegions(data);
          setDistricts(nextDistricts);
          if (initialCustomer?.district) setDistrictCode(nextDistricts.find((option) => option.name.toLowerCase() === initialCustomer.district.toLowerCase())?.code ?? initialCustomer.district);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [cityCode, isIndonesia]);
  const resetFromCountry = (value: string) => {
    setCountry(value);
    setProvinceCode("");
    setCityCode("");
    setDistrictCode("");
  };
  const resetFromProvince = (value: string) => {
    setProvinceCode(value);
    setCityCode("");
    setDistrictCode("");
  };
  const resetFromCity = (value: string) => {
    setCityCode(value);
    setDistrictCode("");
  };
  return (
    <>
      {isIndonesia ? (
        <>
          <CustomerSearchableSelect
            label="Negara"
            name="negara"
            value={country}
            options={countryOptions}
            onChange={resetFromCountry}
          />
          <CustomerSearchableSelect
            label="Provinsi"
            name="provinsi"
            value={provinceCode}
            options={provinces}
            onChange={resetFromProvince}
            submitValue={
              provinces.find((option) => option.code === provinceCode)?.name
            }
          />
          <CustomerSearchableSelect
            label="Kota/Kabupaten"
            name="kota_kabupaten"
            value={cityCode}
            options={cities}
            disabled={!provinceCode}
            onChange={resetFromCity}
            submitValue={
              cities.find((option) => option.code === cityCode)?.name
            }
          />
          <CustomerSearchableSelect
            label="Kecamatan"
            name="kecamatan"
            value={districtCode}
            options={districts}
            disabled={!cityCode}
            onChange={setDistrictCode}
            submitValue={
              districts.find((option) => option.code === districtCode)?.name
            }
          />
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">Kelurahan/Desa</span>
            <input
              name="kelurahan_desa"
              defaultValue={initialCustomer?.village ?? ""}
              className={controlClass}
              placeholder="Ketik kelurahan/desa"
            />
          </label>
        </>
      ) : (
        <>
          <CustomerSearchableSelect
            label="Negara"
            name="negara"
            value={country}
            options={countryOptions}
            onChange={resetFromCountry}
          />
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">Provinsi</span>
            <input
              name="provinsi"
              className={controlClass}
              placeholder="Ketik provinsi"
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">Kota/Kabupaten</span>
            <input
              name="kota_kabupaten"
              className={controlClass}
              placeholder="Ketik kota/kabupaten"
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">Kecamatan</span>
            <input
              name="kecamatan"
              className={controlClass}
              placeholder="Ketik kecamatan"
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="font-medium">Kelurahan/Desa</span>
            <input
              name="kelurahan_desa"
              defaultValue={initialCustomer?.village ?? ""}
              className={controlClass}
              placeholder="Ketik kelurahan/desa"
            />
          </label>
        </>
      )}
    </>
  );
}

export default function CustomerDirectoryPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("Semua tipe");
  const [relationship, setRelationship] = useState("Semua relasi");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [addressValue, setAddressValue] = useState("");
  useEffect(() => {
    setAddressValue(editingCustomer?.address ?? "");
  }, [editingCustomer]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);
  const loadCustomers = async () => {
    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from("cm_customers")
      .select("*")
      .order("created_at", { ascending: false });
    if (fetchError) setError(fetchError.message);
    else
      setCustomers(
        (data ?? []).map((row) => ({
          id: row.id,
          customerCode: row.customer_code ?? "",
          inputDate: row.input_date ?? new Date(row.created_at).toISOString().slice(0, 10),
          name: row.name,
          phone: row.phone,
          email: row.email ?? "",
          address: row.address ?? row.full_address ?? row.alamat ?? "",
          rt: row.rt ?? "",
          rw: row.rw ?? "",
          village: row.village ?? "",
          district: row.district ?? "",
          city: row.city ?? "",
          province: row.province ?? "",
          postalCode: row.postal_code ?? "",
          country: row.country ?? "Indonesia",
          type: row.customer_type ?? "Individu",
          firstSeen: new Date(row.created_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          updated: new Date(row.updated_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          leadSource: row.lead_source ?? row.source ?? "",
          firstContactCompany: row.first_contact_company ?? "",
          relationships: row.relationships ?? [],
        })),
      );
    setLoading(false);
  };
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError("Supabase belum dikonfigurasi.");
      setLoading(false);
      return;
    }
    void loadCustomers();
  }, []);
  const handleAddCustomer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    const form = new FormData(event.currentTarget);
    const relationships = String(form.get("customer_relationship") ?? "")
      .split(", ")
      .filter(Boolean);
    const rt = String(form.get("rt") ?? "").trim() || "-";
    const rw = String(form.get("rw") ?? "").trim() || "-";
    const postalCode = String(form.get("postal_code") ?? "").trim() || "-";
    const customerPayload = {
      name: String(form.get("name") ?? "")
        .trim()
        .toUpperCase(),
      phone: form.get("phone"),
      email: String(form.get("email") ?? "")
        .trim()
        .toLowerCase(),
      address: properText(form.get("address")),
      rt,
      rw,
      rt_rw: `${rt}/${rw}`,
      village: properText(form.get("kelurahan_desa")),
      district: properText(form.get("kecamatan")),
      city: properText(form.get("kota_kabupaten")),
      province: properText(form.get("provinsi")),
      postal_code: postalCode,
      country: properText(form.get("negara")),
      customer_type: form.get("tipe_customer") ?? "Individu",
      lead_source: form.get("lead_source") ?? "",
      source: form.get("lead_source") ?? "",
      first_contact_company: form.get("first_contact_company") ?? "",
      relationships,
      input_date: form.get("input_date") || new Date().toISOString().slice(0, 10),
    };
    const response = editingCustomer
      ? await supabase.from("cm_customers").update(customerPayload).eq("id", editingCustomer.id)
      : await supabase.from("cm_customers").insert(customerPayload);
    if (response.error) {
      setError(`Customer gagal disimpan: ${response.error.message}`);
      setSaving(false);
      return;
    }
    setNotice(editingCustomer ? "Customer berhasil diperbarui." : "Customer berhasil disimpan.");
    setEditingCustomer(null);
    setIsAddOpen(false);
    setSaving(false);
    await loadCustomers();
  };
  const filtered = useMemo(
    () =>
      customers.filter(
        (c) =>
          (!query ||
            [c.id, c.name, c.email, c.phone]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase())) &&
          (type === "Semua tipe" || c.type === type) &&
          (relationship === "Semua relasi" ||
            c.relationships.includes(relationship)),
      ),
    [customers, query, type, relationship],
  );
  const selected = selectedId
    ? customers.find((c) => c.id === selectedId)
    : undefined;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-medium text-primary">
            Customer Intelligence
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Customer Directory
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Satu direktori untuk melihat customer dari seluruh anak perusahaan
            dan hubungan bisnisnya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5">
            <Users className="h-3.5 w-3.5" />{" "}
            {customers.length.toLocaleString("id-ID")} customer
          </Badge>
          <button
            type="button"
            onClick={() => { setEditingCustomer(null); setAddressValue(""); setIsAddOpen(true); }}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <Plus className="h-4 w-4" /> Customer Baru
          </button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Total customer</p>
            <p className="mt-2 text-2xl font-semibold">
              {customers.length.toLocaleString("id-ID")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Data dari Supabase
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Perusahaan terhubung
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {
                new Set(customers.flatMap((customer) => customer.relationships))
                  .size
              }
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Relasi perusahaan
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Customer lintas relasi
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {
                customers.filter(
                  (customer) => customer.relationships.length > 1,
                ).length
              }
            </p>
            <p className="mt-1 text-xs text-amber-600">
              Memiliki lebih dari satu relasi
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                className={`${controlClass} pl-9`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama, ID, email, atau nomor HP..."
              />
            </div>
            <div className="relative h-10 w-full lg:w-48">
              <Filter className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Select
                value={type}
                onValueChange={(value) => value && setType(value)}
              >
                <SelectTrigger className="h-10 min-h-10 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-sm text-foreground shadow-none">
                  <SelectValue placeholder="Semua tipe" />
                </SelectTrigger>
                <SelectContent
                  align="start"
                  side="bottom"
                  sideOffset={6}
                  className="min-w-[var(--anchor-width)] rounded-lg border border-border bg-popover p-1 shadow-lg ring-1 ring-foreground/10"
                >
                  <SelectItem value="Semua tipe">Semua tipe</SelectItem>
                  <SelectItem value="Individu">Individu</SelectItem>
                  <SelectItem value="Perusahaan">Perusahaan</SelectItem>
                  <SelectItem value="Institusi">Institusi</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="relative h-10 w-full lg:w-52">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Select
                value={relationship}
                onValueChange={(value) => value && setRelationship(value)}
              >
                <SelectTrigger className="h-10 min-h-10 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-sm text-foreground shadow-none">
                  <SelectValue placeholder="Semua relasi" />
                </SelectTrigger>
                <SelectContent
                  align="start"
                  side="bottom"
                  sideOffset={6}
                  className="min-w-[var(--anchor-width)] rounded-lg border border-border bg-popover p-1 shadow-lg ring-1 ring-foreground/10"
                >
                  <SelectItem value="Semua relasi">Semua relasi</SelectItem>
                  <SelectItem value="Tunas Bahasa">Tunas Bahasa</SelectItem>
                  <SelectItem value="TurkiUp">TurkiUp</SelectItem>
                  <SelectItem value="Alkapreloved">Alkapreloved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="grid items-start gap-4">
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-semibold">Daftar customer</h2>
            {notice && (
              <p className="mt-2 text-xs text-emerald-600">{notice}</p>
            )}
            {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          </div>{" "}
          <div className="overflow-x-auto">
            <table className="min-w-[1180px] w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/30 text-xs text-muted-foreground">
                <tr>
                  <th className="sticky left-0 z-20 bg-muted/30 px-5 py-3 font-medium shadow-[6px_0_10px_-8px_rgba(15,23,42,0.35)]">
                    Customer
                  </th>
                  <th className="px-5 py-3 font-medium">ID</th>
                  <th className="px-5 py-3 font-medium">Tipe</th>
                  <th className="px-5 py-3 font-medium">Nomor HP</th>
                  <th className="px-5 py-3 font-medium">Kota</th>
                  <th className="px-5 py-3 font-medium">Lead Source</th>
                  <th className="px-5 py-3 font-medium">Relasi</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-10 text-center text-sm text-muted-foreground"
                    >
                      Memuat data customer...
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => (
                    <tr
                      key={c.id}
                      className="group transition-colors hover:bg-muted/40"
                    >
                      <td className="sticky left-0 z-10 bg-card px-5 py-4 shadow-[6px_0_10px_-8px_rgba(15,23,42,0.35)]">
                        <button
                          type="button"
                          onClick={() => setSelectedId(c.id)}
                          className="flex items-center gap-3 text-left"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                            {c.name
                              .split(" ")
                              .map((p) => p[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                          <span className="min-w-0">
                            <span className="block max-w-52 truncate font-medium text-foreground">
                              {c.name}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td
                        className="whitespace-nowrap px-5 py-4 font-mono text-xs text-muted-foreground"
                        title={c.id}
                      >
                        {c.customerCode || shortGroupId(c.id, c.firstContactCompany, customers.length - customers.findIndex((item) => item.id === c.id), c.inputDate)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="secondary" className="text-[10px]">
                          {c.type}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {c.phone}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        <span className="block max-w-52 truncate">
                          {c.village}, {c.district}
                        </span>
                        <span className="block text-xs">
                          {c.postalCode}, {c.country}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                        {c.leadSource}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex max-w-36 flex-wrap gap-1">
                          {c.relationships.map((r) => (
                            <Badge
                              key={r}
                              variant="outline"
                              className="text-[10px]"
                            >
                              {r}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedId(c.id)}
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                          aria-label={`Lihat detail ${c.name}`}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {!loading && !filtered.length && (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                Customer tidak ditemukan.
              </div>
            )}
          </div>
        </Card>
      </div>
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) =>
            event.target === event.currentTarget && setIsAddOpen(false)
          }
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-card text-card-foreground shadow-2xl ring-1 ring-foreground/10">
            <div className="flex shrink-0 items-start justify-between border-b border-border px-6 pb-4 pt-6">
              <div>
                <h2 className="text-lg font-semibold">{editingCustomer ? "Edit customer" : "Tambah customer baru"}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Isi data customer untuk rancangan direktori.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Tutup form customer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              key={editingCustomer?.id ?? "new"}
              className="min-h-0 overflow-y-auto px-6 pb-6 pt-5 grid gap-4 sm:grid-cols-2"
              onSubmit={handleAddCustomer}
            >
              <label className="space-y-1.5 text-sm sm:col-span-2">
                <span className="font-medium">Nama lengkap pelanggan</span>
                <input
                  required
                  name="name"
                  key={editingCustomer?.id ?? "new"}
                  defaultValue={editingCustomer?.name ?? ""}
                  className={`${controlClass} uppercase`}
                  placeholder="Masukkan nama lengkap"
                />
              </label>
              <PhoneField initialValue={editingCustomer?.phone ?? ""} />
              <EmailField initialValue={editingCustomer?.email ?? ""} />
              <label className="space-y-1.5 text-sm sm:col-span-2">
                <span className="font-medium">Alamat lengkap</span>
                <textarea
                  name="address"
                  value={addressValue}
                  onChange={(event) => setAddressValue(event.target.value)}
                  rows={2}
                  className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                  style={{ textTransform: "capitalize" }}
                  placeholder="Nama jalan dan nomor rumah"
                />
              </label>
              <CustomerAddressFields initialCustomer={editingCustomer} />
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">RT</span>
                <input name="rt" defaultValue={editingCustomer?.rt ?? ""} className={controlClass} placeholder="001" />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">RW</span>
                <input name="rw" defaultValue={editingCustomer?.rw ?? ""} className={controlClass} placeholder="002" />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Kode pos</span>
                <input
                  name="postal_code"
                  defaultValue={editingCustomer?.postalCode ?? ""}
                  className={controlClass}
                  placeholder="Kode pos"
                />
              </label>
              <CustomerFormSelect
                label="Tipe customer"
                name="tipe_customer"
                initialValue="Individu"
                options={["Individu", "Perusahaan", "Institusi"]}
              />
              <CustomerFormSelect
                label="Lead Source"
                name="lead_source"
                initialValue="Instagram"
                options={[
                  "Instagram",
                  "Shopee",
                  "TikTok",
                  "Facebook",
                  "Google",
                  "Referral",
                  "Lainnya",
                ]}
              />
              <CustomerFormSelect
                label="First Contact Company"
                name="first_contact_company"
                initialValue="TurkiUp"
                options={["TurkiUp", "Tunas Bahasa", "Alkapreloved"]}
              />
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Tanggal input</span>
                <input type="date" name="input_date" defaultValue={editingCustomer?.inputDate ?? new Date().toISOString().slice(0, 10)} className={controlClass} />
              </label>
              <CustomerMultiSelect
                label="Customer Relationship"
                name="customer_relationship"
                options={["TurkiUp", "Tunas Bahasa", "Alkapreloved"]}
                initialValues={editingCustomer?.relationships ?? []}
              />
              <div className="flex justify-end gap-2 border-t border-border pt-4 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="h-9 rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/35 p-4"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) =>
            event.target === event.currentTarget && setSelectedId(null)
          }
        >
          <aside className="h-full w-full max-w-md overflow-y-auto rounded-xl bg-card p-5 text-card-foreground shadow-2xl ring-1 ring-foreground/10">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs text-muted-foreground">ID grup</p>
                <p className="mt-1 font-mono text-sm font-medium" title={selected.id}>
                  {selected.customerCode || shortGroupId(selected.id, selected.firstContactCompany, customers.length - customers.findIndex((item) => item.id === selected.id), selected.inputDate)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => { setSelectedId(null); setEditingCustomer(selected); setAddressValue(selected.address); setIsAddOpen(true); }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                  aria-label={`Edit customer ${selected.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Tutup detail customer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="mt-5 text-lg font-semibold">{selected.name}</h2>
              <Badge variant="outline">{selected.type}</Badge>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {selected.phone}
              </p>
              <p className="flex gap-3 break-all">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {selected.email}
              </p>
              <p className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {selected.address}, RT {selected.rt}/RW {selected.rw},{" "}
                {selected.village}, {selected.district}, {selected.city},{" "}
                {selected.province} {selected.postalCode}, {selected.country}
              </p>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-5 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">
                  Tanggal pertama masuk
                </dt>
                <dd className="mt-1 font-medium">{selected.firstSeen}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  Terakhir diperbarui
                </dt>
                <dd className="mt-1 font-medium">{selected.updated}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Lead Source</dt>
                <dd className="mt-1 font-medium">{selected.leadSource}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  First Contact Company
                </dt>
                <dd className="mt-1 font-medium">
                  {selected.firstContactCompany}
                </dd>
              </div>
            </dl>
            <div className="mt-5 border-t border-border pt-5">
              <p className="text-xs text-muted-foreground">
                Customer Relationship
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.relationships.map((r) => (
                  <Badge key={r} variant="secondary">
                    {r}
                  </Badge>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
