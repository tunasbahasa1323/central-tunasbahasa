"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  MoreHorizontal,
  Eye,
  KeyRound,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Employee = {
  name: string;
  id: string;
  databaseId?: string;
  role: string;
  sectors: string[];
  status: string;
  joinDate: string;
  initials: string;
  nik?: string;
  citizenship?: string;
  identityType?: string;
  passportNumber?: string;
  maritalStatus?: string;
  religion?: string;
  personalEmail?: string;
  companyEmail?: string;
  country?: string;
  province?: string;
  city?: string;
  district?: string;
  village?: string;
  rtRw?: string;
  postalCode?: string;
  ktpDocument?: string;
  profilePhoto?: string;
  email?: string;
  whatsapp?: string;
  phone?: string;
  birthPlace?: string;
  birthDate?: string;
  gender?: string;
  address?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  bankBranch?: string;
};

const roleStyles: Record<string, string> = {
  Staff: "bg-blue-100 text-blue-700 border-blue-200",
  Manager: "bg-amber-100 text-amber-700 border-amber-200",
  "Super Admin": "bg-indigo-100 text-indigo-700 border-indigo-200",
};

async function uploadEmployeeFile(file: File | null, endpoint: string) {
  if (!file || file.size === 0) return null;
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(endpoint, { method: "POST", body });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Upload file gagal.");
  return String(result.secureUrl ?? "");
}

function formValue(formData: FormData, name: string) {
  const value = String(formData.get(name) ?? "").trim();
  return value || null;
}

function sortEmployeesByCode(rows: Employee[]) {
  return [...rows].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

function formatEmployeeCode(
  storedCode: string | null | undefined,
  createdAt: string,
  databaseRole: string,
  fallbackSequence: number,
) {
  const createdDate = new Date(createdAt);
  const expectedDivision = databaseRole === "superadmin" || databaseRole === "manager" ? "MG" : "OP";
  const storedMatch = storedCode?.match(/^BLB-(\d{6})-(MG|OP)-(\d{3})$/);
  if (storedMatch && storedMatch[2] === expectedDivision) return storedMatch[0];

  const yearMonth = `${createdDate.getUTCFullYear()}${String(createdDate.getUTCMonth() + 1).padStart(2, "0")}`;
  const divisionCode = expectedDivision;
  const storedSequence = storedCode?.match(/(\d+)$/)?.[1];
  const sequence = Number(storedSequence ?? fallbackSequence);

  return `BLB-${yearMonth}-${divisionCode}-${String(sequence).padStart(3, "0")}`;
}

export default function EmployeePage() {
  const [employeeRows, setEmployeeRows] = useState<Employee[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
  const [employeeLoadError, setEmployeeLoadError] = useState<string | null>(
    null,
  );
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("Semua role");
  const [status, setStatus] = useState("Semua status");
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [employeeFormStep, setEmployeeFormStep] = useState<1 | 2>(1);
  const [employeeAction, setEmployeeAction] = useState<
    "view" | "reset" | "edit" | null
  >(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const employeeDraftRef = useRef(new FormData());
  const [isSavingEmployee, setIsSavingEmployee] = useState(false);
  const [saveEmployeeMessage, setSaveEmployeeMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadEmployees() {
      setIsLoadingEmployees(true);
      if (!isSupabaseConfigured) {
        setEmployeeLoadError(
          "Environment Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.",
        );
        setIsLoadingEmployees(false);
        return;
      }
      const { data, error } = await supabase
        .from("cm_employees")
        .select("*")
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (error) {
        setEmployeeLoadError(error.message);
        setEmployeeRows([]);
        setIsLoadingEmployees(false);
        return;
      }
      const mapped = (data ?? []).map((row, index) => {
        const sectors = ["Operasional"];
        return {
          name: row.nama_lengkap,
          id: formatEmployeeCode(
            row.employee_code,
            row.created_at,
            row.role,
            index + 1,
          ),
          databaseId: row.id,
          role:
            row.role === "superadmin"
              ? "Super Admin"
              : row.role === "manager"
                ? "Manager"
                : "Staff",
          sectors,
          status: row.is_active ? "Aktif" : "Tidak aktif",
          joinDate: new Intl.DateTimeFormat("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }).format(new Date(row.created_at)),
          initials: row.nama_lengkap
            .split(" ")
            .map((part: string) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
          nik: row.nik,
          citizenship: row.kewarganegaraan,
          identityType: row.jenis_identitas,
          passportNumber: row.nomor_paspor,
          maritalStatus: row.status_pernikahan,
          religion: row.agama,
          personalEmail: row.email_pribadi,
          companyEmail: row.email_perusahaan,
          country: row.negara,
          province: row.provinsi,
          city: row.kabupaten_kota,
          district: row.kecamatan,
          village: row.kelurahan_desa,
          rtRw: row.rt_rw,
          postalCode: row.kode_pos,
          ktpDocument: row.dokumen_ktp,
          profilePhoto: row.foto_profil,
          email: row.email,
          whatsapp: row.no_wa,
          phone: row.no_tlp,
          birthPlace: row.tempat_lahir,
          birthDate: row.tanggal_lahir,
          gender: row.jenis_kelamin,
          address: row.alamat,
          bankName: row.nama_bank,
          accountNumber: row.nomor_rekening,
          accountHolder: row.nama_pemilik_rekening,
          bankBranch: row.cabang_bank,
        } satisfies Employee;
      });
      setEmployeeRows(sortEmployeesByCode(mapped));
      setEmployeeLoadError(null);
      setIsLoadingEmployees(false);
    }
    void loadEmployees();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredEmployees = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();
    return employeeRows.filter((employee) => {
      const matchesQuery =
        !normalizedQuery ||
        [employee.name, employee.id, ...employee.sectors].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        );
      return (
        matchesQuery &&
        (role === "Semua role" || employee.role === role) &&
        (status === "Semua status" || employee.status === status)
      );
    });
  }, [employeeRows, query, role, status]);

  const pageSize = 10;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize),
  );
  const visibleEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-1 text-sm font-medium text-primary">
            People directory
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Employee
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola data karyawan dan penempatan unit operasional.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setSaveEmployeeMessage(null);
              setEmployeeFormStep(1);
              setIsAddEmployeeOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Tambah karyawan
          </Button>
        </div>
      </div>

      {employeeLoadError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Data karyawan dari Supabase belum dapat dimuat: {employeeLoadError}
        </p>
      )}
      {saveEmployeeMessage && (
        <p
          className={`rounded-lg border px-4 py-3 text-sm ${saveEmployeeMessage.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"}`}
        >
          {saveEmployeeMessage.text}
        </p>
      )}
      {isLoadingEmployees && (
        <p className="text-sm text-muted-foreground">
          Memuat data karyawan dari Supabase...
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total karyawan</p>
              <p className="text-xl font-bold">{employeeRows.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Karyawan aktif</p>
              <p className="text-xl font-bold">
                {
                  employeeRows.filter((employee) => employee.status === "Aktif")
                    .length
                }
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <SlidersHorizontal className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Sektor terisi</p>
              <p className="text-xl font-bold">3</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama atau ID..."
                className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <FilterMenu
                label={role}
                options={["Semua role", "Staff", "Manager"]}
                onChange={setRole}
              />
              <FilterMenu
                label={status}
                options={["Semua status", "Aktif", "Tidak aktif"]}
                onChange={setStatus}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Karyawan</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Unit operasional</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Tanggal masuk</th>
                  <th className="px-4 py-3">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleEmployees.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-muted-foreground"
                    >
                      {isLoadingEmployees
                        ? "Memuat data karyawan..."
                        : employeeLoadError
                          ? "Data karyawan belum tersedia dari Supabase."
                          : "Belum ada data karyawan"}
                    </td>
                  </tr>
                ) : (
                  visibleEmployees.map((employee) => (
                    <tr
                      key={employee.id}
                      className="border-b last:border-0 transition-colors hover:bg-muted/30"
                    >
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-secondary text-xs text-secondary-foreground">
                              {employee.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-foreground">
                              {employee.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {employee.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleStyles[employee.role]}`}
                        >
                          {employee.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div
                          className="group relative flex w-fit items-center gap-1.5"
                          title={employee.sectors.join(", ")}
                        >
                          <Badge variant="secondary" className="font-normal">
                            {employee.sectors[0]}
                          </Badge>
                          {employee.sectors.length > 1 && (
                            <>
                              <span className="text-xs font-medium text-muted-foreground">
                                +{employee.sectors.length - 1}
                              </span>
                              <div className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 min-w-36 rounded-lg border border-border bg-popover p-2.5 text-popover-foreground opacity-0 shadow-lg transition-opacity group-hover:pointer-events-auto group-hover:opacity-100">
                                <p className="mb-1.5 text-[9px] font-semibold text-muted-foreground">
                                  Unit operasional
                                </p>
                                <div className="flex flex-col gap-1">
                                  {employee.sectors.map((item) => (
                                    <span key={item} className="text-xs">
                                      {item}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${employee.status === "Aktif" ? "text-emerald-600" : "text-muted-foreground"}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${employee.status === "Aktif" ? "bg-emerald-500" : "bg-muted-foreground"}`}
                          />
                          {employee.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {employee.joinDate}
                      </td>
                      <td className="px-4 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground"
                            aria-label={`Aksi untuk ${employee.name}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-44">
                            <DropdownMenuItem
                              onClick={() => {
                                    setSaveEmployeeMessage(null);
                                    setSelectedEmployee(employee);
                                    setEmployeeAction("view");
                                  }}
                            >
                              <Eye className="h-4 w-4" /> Lihat data
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                    setSaveEmployeeMessage(null);
                                    setSelectedEmployee(employee);
                                    setEmployeeAction("edit");
                                  }}
                            >
                              <Pencil className="h-4 w-4" /> Edit karyawan
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                    setSaveEmployeeMessage(null);
                                    setSelectedEmployee(employee);
                                    setEmployeeAction("reset");
                                  }}
                            >
                              <KeyRound className="h-4 w-4" /> Reset password
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {filteredEmployees.length === 0 &&
              !isLoadingEmployees &&
              employeeLoadError && (
                <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                  Tidak ada data karyawan dari Supabase.
                </div>
              )}
          </div>
          <div className="flex flex-col gap-3 border-t border-border px-6 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Menampilkan {visibleEmployees.length} dari{" "}
              {filteredEmployees.length} karyawan
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Sebelumnya
              </Button>
              <span>
                Halaman {currentPage} dari {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      {employeeAction && selectedEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEmployeeAction(null);
              setSelectedEmployee(null);
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-card p-6 text-card-foreground shadow-2xl ring-1 ring-foreground/10">
            <h2 className="shrink-0 text-lg font-semibold">
              {employeeAction === "view"
                ? "Data karyawan"
                : employeeAction === "edit"
                  ? "Edit karyawan"
                  : "Reset password"}
            </h2>
            <div className="min-h-0 flex-1 overflow-y-auto pr-2">
              {employeeAction === "view" ? (
                <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <DetailItem label="Nama lengkap" value={selectedEmployee.name} />
                  <DetailItem label="Kewarganegaraan" value={selectedEmployee.citizenship} />
                  <DetailItem label={selectedEmployee.citizenship === "WNA" ? "Nomor paspor" : "NIK"} value={selectedEmployee.citizenship === "WNA" ? selectedEmployee.passportNumber : selectedEmployee.nik} />
                  <DetailItem label="Jenis kelamin" value={selectedEmployee.gender} />
                  <DetailItem label="Tempat lahir" value={selectedEmployee.birthPlace} />
                  <DetailItem label="Tanggal lahir" value={selectedEmployee.birthDate} />
                  <DetailItem label="Status pernikahan" value={selectedEmployee.maritalStatus} />
                  <DetailItem label="Agama" value={selectedEmployee.religion} />
                  <DetailItem label="Email pribadi" value={selectedEmployee.personalEmail} />
                  <DetailItem label="Email perusahaan" value={selectedEmployee.companyEmail ?? selectedEmployee.email} />
                  <DetailItem label="Nomor WhatsApp" value={selectedEmployee.whatsapp} />
                  <DetailItem label="Nomor telepon" value={selectedEmployee.phone} />
                  <DetailItem label="Alamat lengkap" value={selectedEmployee.address} fullWidth />
                  <DetailItem label="Negara" value={selectedEmployee.country} />
                  <DetailItem label="Provinsi" value={selectedEmployee.province} />
                  <DetailItem label="Kabupaten/Kota" value={selectedEmployee.city} />
                  <DetailItem label="Kecamatan" value={selectedEmployee.district} />
                  <DetailItem label="Kelurahan/Desa" value={selectedEmployee.village} />
                  <DetailItem label="RT/RW" value={selectedEmployee.rtRw} />
                  <DetailItem label="Kode pos" value={selectedEmployee.postalCode} />
                  <DetailItem label="Unit operasional" value={selectedEmployee.sectors.join(", ")} />
                  <DetailItem label="Role" value={selectedEmployee.role} />
                  <DetailItem label="Status" value={selectedEmployee.status} />
                  <DetailItem label="Dokumen" value={selectedEmployee.ktpDocument ? "Tersedia" : "Belum ada"} />
                  <div className="sm:col-span-2 border-t border-border pt-4">
                    <p className="mb-3 font-medium">Data rekening</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <DetailItem label="Nama bank" value={selectedEmployee.bankName} />
                      <DetailItem label="Nomor rekening" value={selectedEmployee.accountNumber} />
                      <DetailItem label="Nama pemilik rekening" value={selectedEmployee.accountHolder} />
                      <DetailItem label="Cabang bank" value={selectedEmployee.bankBranch} />
                    </div>
                  </div>
                </div>
              ) : employeeAction === "edit" ? (
                <form
                  id="edit-employee-form"
                  className="mt-4 grid gap-4 text-sm sm:grid-cols-2"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    setSaveEmployeeMessage(null);
                    if (!isSupabaseConfigured || !selectedEmployee.databaseId) {
                      setSaveEmployeeMessage({
                        type: "error",
                        text: "Data karyawan tidak memiliki ID database yang valid.",
                      });
                      return;
                    }

                    const formData = new FormData(event.currentTarget);
                    try {
                      const ktpUrl = await uploadEmployeeFile(formData.get("dokumen_ktp") as File | null, "/api/cloudinary/upload");
                      const profileUrl = await uploadEmployeeFile(formData.get("foto_profil") as File | null, "/api/cloudinary/profile");
                      if (ktpUrl) formData.set("dokumen_ktp_url", ktpUrl);
                      if (profileUrl) formData.set("foto_profil_url", profileUrl);
                    } catch (error) {
                      setSaveEmployeeMessage({ type: "error", text: error instanceof Error ? error.message : "Upload file gagal." });
                      return;
                    }
                    const roleValue = String(formData.get("role") ?? "Staff");
                    const sectorNames: string[] = [];
                    const nextDivision = roleValue === "Super Admin" || roleValue === "Manager" ? "MG" : "OP";
                    const currentCodeMatch = selectedEmployee.id.match(/^BLB-(\d{6})-(MG|OP)-(\d{3})$/);
                    const yearMonth = currentCodeMatch?.[1] ?? `${new Date().getUTCFullYear()}${String(new Date().getUTCMonth() + 1).padStart(2, "0")}`;
                    const { data: existingCodes, error: codeError } = await supabase
                      .from("cm_employees")
                      .select("employee_code")
                      .neq("id", selectedEmployee.databaseId);
                    if (codeError) {
                      setSaveEmployeeMessage({ type: "error", text: codeError.message });
                      return;
                    }
                    const usedSequences = new Set(
                      (existingCodes ?? [])
                        .map((row) => String(row.employee_code).match(new RegExp(`^BLB-${yearMonth}-(?:MG|OP)-(\\d{3})$`))?.[1])
                        .filter(Boolean),
                    );
                    const currentSequence = selectedEmployee.id.match(/^BLB-\d{6}-(?:MG|OP)-(\d{3})$/)?.[1];
                    let nextSequence = currentSequence ? Number(currentSequence) : 1;
                    if (!currentSequence || usedSequences.has(String(nextSequence).padStart(3, "0"))) {
                      nextSequence = 1;
                      while (usedSequences.has(String(nextSequence).padStart(3, "0"))) nextSequence += 1;
                    }
                    const nextEmployeeCode = `BLB-${yearMonth}-${nextDivision}-${String(nextSequence).padStart(3, "0")}`;
                    const updates = {
                      employee_code: nextEmployeeCode,
                      nama_lengkap: String(
                        formData.get("nama_lengkap") ?? "",
                      ).trim(),
                      nik: formValue(formData, "kewarganegaraan") === "WNA" ? null : formValue(formData, "nik"),
                      kewarganegaraan: formValue(formData, "kewarganegaraan"),
                      jenis_identitas: formValue(formData, "jenis_identitas"),
                      nomor_paspor: formValue(formData, "nomor_paspor"),
                      status_pernikahan: formValue(formData, "status_pernikahan"),
                      agama: formValue(formData, "agama"),
                      email_pribadi: formValue(formData, "email_pribadi"),
                      email_perusahaan: formValue(formData, "email_perusahaan"),
                      email: formValue(formData, "email_perusahaan") ?? formValue(formData, "email_pribadi"),
                      negara: formValue(formData, "negara"),
                      provinsi: formValue(formData, "provinsi"),
                      kabupaten_kota: formValue(formData, "kabupaten_kota"),
                      kecamatan: formValue(formData, "kecamatan"),
                      kelurahan_desa: formValue(formData, "kelurahan_desa"),
                      rt_rw: formValue(formData, "rt_rw"),
                      kode_pos: formValue(formData, "kode_pos"),
                      dokumen_ktp: formValue(formData, "dokumen_ktp_url") ?? selectedEmployee.ktpDocument ?? null,
                      foto_profil: formValue(formData, "foto_profil_url") ?? selectedEmployee.profilePhoto ?? null,
                      no_wa: formValue(formData, "no_wa"),
                      no_tlp: String(formData.get("no_tlp") ?? "") || null,
                      tempat_lahir:
                        String(formData.get("tempat_lahir") ?? "") || null,
                      tanggal_lahir:
                        String(formData.get("tanggal_lahir") ?? "") || null,
                      jenis_kelamin:
                        String(formData.get("jenis_kelamin") ?? "") || null,
                      alamat: String(formData.get("alamat") ?? "") || null,
                      role:
                        roleValue === "Super Admin"
                          ? "superadmin"
                          : roleValue === "Manager"
                            ? "manager"
                            : "staff",
                      nama_bank:
                        String(formData.get("nama_bank") ?? "") || null,
                      nomor_rekening:
                        String(formData.get("nomor_rekening") ?? "") || null,
                      nama_pemilik_rekening:
                        String(formData.get("nama_pemilik_rekening") ?? "") ||
                        null,
                      cabang_bank:
                        String(formData.get("cabang_bank") ?? "") || null,
                    };

                    setIsSavingEmployee(true);
                    const { error: employeeError } = await supabase
                      .from("cm_employees")
                      .update(updates)
                      .eq("id", selectedEmployee.databaseId)
                      .select("id")
                      .single();
                    if (employeeError) {
                      setSaveEmployeeMessage({
                        type: "error",
                        text: employeeError.message,
                      });
                      setIsSavingEmployee(false);
                      return;
                    }


                    const nextEmployee: Employee = {
                      ...selectedEmployee,
                      name: updates.nama_lengkap,
                      id: nextEmployeeCode || selectedEmployee.id,
                      role: roleValue,
                      sectors: sectorNames,
                      nik: updates.nik ?? undefined,
                      email: updates.email ?? undefined,
                      whatsapp: updates.no_wa ?? undefined,
                      phone: updates.no_tlp ?? undefined,
                      birthPlace: updates.tempat_lahir ?? undefined,
                      birthDate: updates.tanggal_lahir ?? undefined,
                      gender: updates.jenis_kelamin ?? undefined,
                      address: updates.alamat ?? undefined,
                      bankName: updates.nama_bank ?? undefined,
                      accountNumber: updates.nomor_rekening ?? undefined,
                      accountHolder: updates.nama_pemilik_rekening ?? undefined,
                      bankBranch: updates.cabang_bank ?? undefined,
                    };
                    setEmployeeRows((rows) =>
                      sortEmployeesByCode(
                        rows.map((row) =>
                          row.databaseId === selectedEmployee.databaseId
                            ? nextEmployee
                            : row,
                        ),
                      ),
                    );
                    setSaveEmployeeMessage({
                      type: "success",
                      text: "Perubahan karyawan berhasil disimpan",
                    });
                    setIsSavingEmployee(false);
                    setEmployeeAction(null);
                    setSelectedEmployee(null);
                  }}
                >
                  <FormField
                    label="Nama lengkap"
                    name="nama_lengkap"
                    defaultValue={selectedEmployee.name}
                  />
                  <IdentityFields employee={selectedEmployee} basicOnly />
                  <GenderField defaultValue={selectedEmployee.gender} />
                  <FormField label="Tempat lahir" name="tempat_lahir" required={false} defaultValue={selectedEmployee.birthPlace} />
                  <FormField label="Tanggal lahir" name="tanggal_lahir" type="date" required={false} defaultValue={selectedEmployee.birthDate} />
                  <IdentityFields employee={selectedEmployee} detailsOnly />
                  <FormField label="Nomor WhatsApp" name="no_wa" required={false} defaultValue={selectedEmployee.whatsapp} />
                  <FormField label="Nomor telepon" name="no_tlp" required={false} defaultValue={selectedEmployee.phone} />
                  <AddressFields employee={selectedEmployee} />
                  <label className="space-y-1.5 text-sm sm:col-span-2">
                    <span className={FIELD_LABEL_CLASS}>Alamat lengkap</span>
                    <textarea name="alamat" defaultValue={selectedEmployee.address} rows={3} className={FIELD_TEXTAREA_CLASS} />
                  </label>
                  <fieldset className="space-y-2 sm:col-span-2">
                    <legend className="text-sm font-medium text-foreground">
                      Unit operasional
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {["Operasional"].map(
                        (businessSector) => (
                          <label
                            key={businessSector}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-3 py-2.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                          >
                            <input
                              type="checkbox"
                              name="operational-unit"
                              value={businessSector}
                              defaultChecked={selectedEmployee.sectors.includes(
                                businessSector,
                              )}
                              className="h-4 w-4 accent-primary"
                            />
                            <span>{businessSector}</span>
                          </label>
                        ),
                      )}
                    </div>
                  </fieldset>
                  <RoleField defaultValue={selectedEmployee.role} options={["Staff", "Manager", "Super Admin"]} />
                  <FileFields employee={selectedEmployee} />
                  <div className="sm:col-span-2 border-t border-border pt-4">
                    <p className="mb-3 font-medium">Data rekening</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        label="Nama bank"
                        name="nama_bank"
                        defaultValue={selectedEmployee.bankName}
                      />
                      <FormField
                        label="Nomor rekening"
                        name="nomor_rekening"
                        defaultValue={selectedEmployee.accountNumber}
                      />
                      <FormField
                        label="Nama pemilik rekening"
                        name="nama_pemilik_rekening"
                        defaultValue={selectedEmployee.accountHolder}
                      />
                      <FormField
                        label="Cabang bank"
                        name="cabang_bank"
                        required={false}
                        defaultValue={selectedEmployee.bankBranch}
                      />
                    </div>
                  </div>
                </form>
              ) : (
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Password untuk {selectedEmployee.name} akan direset ke
                    password default.
                  </p>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    Password default: <strong>Tuba2023</strong>
                  </div>
                </div>
              )}
            </div>
            <div className="mt-6 shrink-0 border-t border-border pt-4">
              {saveEmployeeMessage && (
                <p
                  className={`mb-3 text-right text-xs ${saveEmployeeMessage.type === "success" ? "text-emerald-600" : "text-red-600"}`}
                >
                  {saveEmployeeMessage.text}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEmployeeAction(null);
                    setSelectedEmployee(null);
                    setSaveEmployeeMessage(null);
                  }}
                >
                  Tutup
                </Button>
                {employeeAction === "edit" && (
                  <Button
                    type="submit"
                    form="edit-employee-form"
                    disabled={isSavingEmployee}
                  >
                    <Pencil className="h-4 w-4" />{" "}
                    {isSavingEmployee ? "Menyimpan..." : "Simpan perubahan"}
                  </Button>
                )}
                {employeeAction === "reset" && (
                  <Button
                    onClick={() => {
                      setEmployeeAction(null);
                      setSelectedEmployee(null);
                    }}
                  >
                    Reset password
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {isAddEmployeeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-employee-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSaveEmployeeMessage(null);
              setIsAddEmployeeOpen(false);
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-card p-6 text-card-foreground shadow-2xl ring-1 ring-foreground/10">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 id="add-employee-title" className="text-lg font-semibold">
                  {employeeFormStep === 1
                    ? "Tambah karyawan"
                    : "Data nomor rekening"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Langkah {employeeFormStep} dari 2 ·{" "}
                  {employeeFormStep === 1
                    ? "Data pribadi dan penempatan sektor"
                    : "Informasi rekening untuk kebutuhan payroll"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  setSaveEmployeeMessage(null);
                  setIsAddEmployeeOpen(false);
                }}
                aria-label="Tutup popup"
              >
                ×
              </Button>
            </div>
            <form
              className="mt-5 min-h-0 flex-1 space-y-5 overflow-y-auto pr-2"
              onChange={(event) => {
                const target = event.target as unknown as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
                if (target.name === "operational-unit") {
                  const values = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>('input[name="operational-unit"]:checked')).map((input) => input.value);
                  employeeDraftRef.current.delete("operational-unit");
                  values.forEach((value) => employeeDraftRef.current.append("operational-unit", value));
                } else if (target.name && target.type !== "file") {
                  employeeDraftRef.current.set(target.name, target.value);
                }
              }}
              onSubmit={async (event) => {
                event.preventDefault();
                setSaveEmployeeMessage(null);
                if (!isSupabaseConfigured) {
                  setSaveEmployeeMessage({
                    type: "error",
                    text: "Supabase belum dikonfigurasi. Periksa file .env.local.",
                  });
                  return;
                }

                const formData = new FormData(event.currentTarget);
                for (const [key, value] of employeeDraftRef.current.entries()) {
                  if (key === "operational-unit") continue;
                  formData.set(key, value);
                }
                formData.delete("operational-unit");
                employeeDraftRef.current.getAll("operational-unit").forEach((value) => formData.append("operational-unit", value));
                try {
                  const ktpUrl = await uploadEmployeeFile(formData.get("dokumen_ktp") as File | null, "/api/cloudinary/upload");
                  const profileUrl = await uploadEmployeeFile(formData.get("foto_profil") as File | null, "/api/cloudinary/profile");
                  if (ktpUrl) formData.set("dokumen_ktp_url", ktpUrl);
                  if (profileUrl) formData.set("foto_profil_url", profileUrl);
                } catch (error) {
                  setSaveEmployeeMessage({ type: "error", text: error instanceof Error ? error.message : "Upload file gagal." });
                  return;
                }
                const fullName = String(
                  formData.get("nama_lengkap") ?? "",
                ).trim();
                const nik = String(formData.get("nik") ?? "").trim();
                const email = String(formData.get("email") ?? "").trim();
                const roleValue = String(formData.get("role") ?? "Staff");
                const sectorNames = ["Operasional"];
                const createdAt = new Date().toISOString();
                const divisionCode = roleValue === "Super Admin" || roleValue === "Manager" ? "MG" : "OP";
                const yearMonth = `${createdAt.slice(0, 7).replace("-", "")}`;
                const { data: existingCodes, error: codeError } = await supabase
                  .from("cm_employees")
                  .select("employee_code");
                if (codeError) {
                  setSaveEmployeeMessage({ type: "error", text: codeError.message });
                  return;
                }
                const usedSequences = new Set(
                  (existingCodes ?? [])
                    .map((row) => String(row.employee_code).match(new RegExp(`^BLB-${yearMonth}-(?:MG|OP)-(\\d{3})$`))?.[1])
                    .filter(Boolean),
                );
                let nextSequence = 1;
                while (usedSequences.has(String(nextSequence).padStart(3, "0"))) nextSequence += 1;
                const employeeCode = `BLB-${yearMonth}-${divisionCode}-${String(nextSequence).padStart(3, "0")}`;

                setIsSavingEmployee(true);
                const { data: insertedEmployee, error: employeeError } =
                  await supabase
                    .from("cm_employees")
                    .insert({
                      employee_code: employeeCode,
                      nama_lengkap: fullName,
                      nik: formValue(formData, "kewarganegaraan") === "WNA" ? null : nik,
                      kewarganegaraan: formValue(formData, "kewarganegaraan"),
                      jenis_identitas: formValue(formData, "jenis_identitas"),
                      nomor_paspor: formValue(formData, "nomor_paspor"),
                      status_pernikahan: formValue(formData, "status_pernikahan"),
                      agama: formValue(formData, "agama"),
                      email_pribadi: formValue(formData, "email_pribadi"),
                      email_perusahaan: formValue(formData, "email_perusahaan"),
                      email: email || null,
                      negara: formValue(formData, "negara"), provinsi: formValue(formData, "provinsi"),
                      kabupaten_kota: formValue(formData, "kabupaten_kota"), kecamatan: formValue(formData, "kecamatan"),
                      kelurahan_desa: formValue(formData, "kelurahan_desa"), rt_rw: formValue(formData, "rt_rw"), kode_pos: formValue(formData, "kode_pos"),
                      dokumen_ktp: formValue(formData, "dokumen_ktp_url"), foto_profil: formValue(formData, "foto_profil_url"),
                      no_wa: formValue(formData, "no_wa"),
                      no_tlp: String(formData.get("no_tlp") ?? "") || null,
                      tempat_lahir:
                        String(formData.get("tempat_lahir") ?? "") || null,
                      tanggal_lahir:
                        String(formData.get("tanggal_lahir") ?? "") || null,
                      jenis_kelamin:
                        String(formData.get("jenis_kelamin") ?? "") || null,
                      alamat: String(formData.get("alamat") ?? "") || null,
                      role: roleValue === "Manager" ? "manager" : "staff",
                      nama_bank:
                        String(formData.get("nama_bank") ?? "") || null,
                      nomor_rekening:
                        String(formData.get("nomor_rekening") ?? "") || null,
                      nama_pemilik_rekening:
                        String(formData.get("nama_pemilik_rekening") ?? "") ||
                        null,
                      cabang_bank:
                        String(formData.get("cabang_bank") ?? "") || null,
                    })
                    .select("id")
                    .single();

                if (employeeError || !insertedEmployee) {
                  setSaveEmployeeMessage({
                    type: "error",
                    text:
                      employeeError?.message ?? "Data karyawan gagal disimpan.",
                  });
                  setIsSavingEmployee(false);
                  return;
                }


                const displayRole =
                  roleValue === "Manager" ? "Manager" : "Staff";
                setEmployeeRows((currentRows) => sortEmployeesByCode([
                  {
                    name: fullName,
                    id: employeeCode,
                    role: displayRole,
                    sectors: sectorNames,
                    status: "Aktif",
                    joinDate: new Intl.DateTimeFormat("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(createdAt)),
                    initials: fullName
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase(),
                    nik,
                    email: email || undefined,
                    whatsapp: String(formData.get("no_wa") ?? "") || undefined,
                    phone: String(formData.get("no_tlp") ?? "") || undefined,
                    birthPlace:
                      String(formData.get("tempat_lahir") ?? "") || undefined,
                    birthDate:
                      String(formData.get("tanggal_lahir") ?? "") || undefined,
                    gender:
                      String(formData.get("jenis_kelamin") ?? "") || undefined,
                    address: String(formData.get("alamat") ?? "") || undefined,
                    bankName:
                      String(formData.get("nama_bank") ?? "") || undefined,
                    accountNumber:
                      String(formData.get("nomor_rekening") ?? "") || undefined,
                    accountHolder:
                      String(formData.get("nama_pemilik_rekening") ?? "") ||
                      undefined,
                    bankBranch:
                      String(formData.get("cabang_bank") ?? "") || undefined,
                  },
                  ...currentRows,
                ]));
                setSaveEmployeeMessage({
                  type: "success",
                  text: "Karyawan berhasil disimpan ke Database",
                });
                setIsSavingEmployee(false);
                setIsAddEmployeeOpen(false);
                setEmployeeFormStep(1);
              }}
            >
              {employeeFormStep === 1 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Nama lengkap"
                    name="nama_lengkap"
                    placeholder="Contoh: Ahmad Fauzi"
                  />
                  <IdentityFields basicOnly />
                  <GenderField />
                  <FormField
                    label="Tempat lahir"
                    name="tempat_lahir"
                    placeholder="Contoh: Jakarta"
                  />
                  <FormField
                    label="Tanggal lahir"
                    name="tanggal_lahir"
                    type="date"
                  />
                  <IdentityFields detailsOnly />
                  <FormField
                    label="Nomor WhatsApp"
                    name="no_wa"
                    placeholder="08xxxxxxxxxx"
                  />
                  <FormField
                    label="Nomor telepon"
                    name="no_tlp"
                    placeholder="Nomor telepon"
                  />
                  <label className="space-y-1.5 text-sm sm:col-span-2">
                    <span className="font-medium text-foreground">Alamat lengkap</span>
                    <textarea
                      name="alamat"
                      required
                      rows={3}
                      placeholder="Masukkan alamat lengkap"
                      className={FIELD_TEXTAREA_CLASS}
                    />
                  </label>
                  <AddressFields />
                  <fieldset className="space-y-2 sm:col-span-2">
                    <legend className="text-sm font-medium text-foreground">
                      Unit operasional
                    </legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {["Operasional"].map(
                        (sector) => (
                          <label
                            key={sector}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-3 py-2.5 text-sm transition-colors hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                          >
                            <input
                              type="checkbox"
                              name="operational-unit"
                              value={sector}
                              defaultChecked={sector === "Tunas Bahasa"}
                              className="h-4 w-4 accent-primary"
                            />{" "}
                            <span>{sector}</span>
                          </label>
                        ),
                      )}
                    </div>
                  </fieldset>
                  <RoleField options={["Staff", "Manager"]} />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      label="Nama bank"
                      name="nama_bank"
                      placeholder="Contoh: Bank BCA"
                    />
                    <FormField
                      label="Nomor rekening"
                      name="nomor_rekening"
                      placeholder="Masukkan nomor rekening"
                    />
                    <FormField
                      label="Nama pemilik rekening"
                      name="nama_pemilik_rekening"
                      placeholder="Sesuai buku rekening"
                    />
                    <FormField
                      label="Cabang bank"
                      name="cabang_bank"
                      placeholder="Opsional"
                      required={false}
                    />
                  </div>
                  <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                    Pastikan nomor rekening dan nama pemilik sudah sesuai untuk
                    proses payroll.
                  </div>
                </div>
              )}
              <div className="flex shrink-0 justify-end gap-2 border-t border-border bg-card pt-4">
                {employeeFormStep === 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEmployeeFormStep(1)}
                  >
                    Kembali
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSaveEmployeeMessage(null);
                    setIsAddEmployeeOpen(false);
                  }}
                >
                  Batal
                </Button>
                {employeeFormStep === 1 ? (
                  <Button type="button" onClick={() => setEmployeeFormStep(2)}>
                    Lanjut ke data rekening
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSavingEmployee}>
                    {isSavingEmployee ? "Menyimpan..." : "Simpan karyawan"}
                  </Button>
                )}
                {saveEmployeeMessage && (
                  <p
                    className={`self-center text-xs ${saveEmployeeMessage.type === "success" ? "text-emerald-600" : "text-red-600"}`}
                  >
                    {saveEmployeeMessage.text}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const FIELD_LABEL_CLASS = "font-medium text-foreground";
const FIELD_CONTROL_CLASS = "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";
const FIELD_TEXTAREA_CLASS = "w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30";

type StyledSelectOption = { value: string; label: string };

function SearchableSelect({
  name,
  value,
  options,
  onChange,
  disabled = false,
}: {
  name: string;
  value: string;
  options: StyledSelectOption[];
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value || option.label === value);
  const filtered = options.filter((option) =>
    option.label.toLowerCase().includes(query.toLowerCase().trim()),
  );

  return (
    <div className="relative">
      <input type="hidden" name={name} value={value} />
      <input
        value={open ? query : selected?.label ?? ""}
        placeholder={`Pilih atau ketik ${name.replaceAll("_", " ")}`}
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
        className={`${FIELD_CONTROL_CLASS} pr-9`}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
      />
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-48 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10">
          {filtered.length ? filtered.map((option) => (
            <button
              key={option.value}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange?.(option.value);
                setQuery("");
                setOpen(false);
              }}
              className="flex w-full rounded-md px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground"
            >
              {option.label}
            </button>
          )) : <p className="px-3 py-2 text-sm text-muted-foreground">Data tidak ditemukan</p>}
        </div>
      )}
    </div>
  );
}

function StyledSelect({
  name,
  value,
  options,
  onChange,
  disabled = false,
  submittedValue,
}: {
  name: string;
  value: string;
  options: StyledSelectOption[];
  onChange?: (value: string) => void;
  disabled?: boolean;
  submittedValue?: string;
}) {
  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Select value={value} onValueChange={(nextValue) => nextValue && onChange?.(nextValue)} disabled={disabled}>
        <SelectTrigger className={`${FIELD_CONTROL_CLASS} pr-9 shadow-none data-[size=default]:h-9`}>
          <SelectValue placeholder={`Pilih ${name.replaceAll("_", " ")}`} />
        </SelectTrigger>
        <SelectContent
          align="start"
          side="bottom"
          sideOffset={6}
          className="max-h-48 min-w-[var(--anchor-width)] rounded-lg border border-border bg-popover p-1 shadow-lg ring-1 ring-foreground/10"
        >
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}

function RoleField({ defaultValue = "", options }: { defaultValue?: string; options: string[] }) {
  const [role, setRole] = useState(defaultValue);

  return (
    <label className="space-y-1.5 text-sm">
      <span className={FIELD_LABEL_CLASS}>Role</span>
      <StyledSelect
        name="role"
        value={role}
        onChange={setRole}
        options={options.map((option) => ({ value: option, label: option }))}
      />
    </label>
  );
}

function GenderField({ defaultValue = "" }: { defaultValue?: string }) {
  const [gender, setGender] = useState(defaultValue);

  return (
    <label className="space-y-1.5 text-sm">
      <span className={FIELD_LABEL_CLASS}>Jenis kelamin</span>
      <StyledSelect
        name="jenis_kelamin"
        value={gender}
        onChange={setGender}
        options={[
          { value: "Laki-laki", label: "Laki-laki" },
          { value: "Perempuan", label: "Perempuan" },
        ]}
      />
    </label>
  );
}

function IdentityFields({ employee, basicOnly = false, detailsOnly = false }: { employee?: Employee; basicOnly?: boolean; detailsOnly?: boolean }) {
  const [citizenship, setCitizenship] = useState(employee?.citizenship ?? "WNI");
  const [maritalStatus, setMaritalStatus] = useState(employee?.maritalStatus ?? "");
  const [religion, setReligion] = useState(employee?.religion ?? "");
  const isWna = citizenship === "WNA";

  return <>
    {!detailsOnly && <>
      <label className="space-y-1.5 text-sm">
        <span className={FIELD_LABEL_CLASS}>Kewarganegaraan</span>
        <StyledSelect name="kewarganegaraan" value={citizenship} onChange={setCitizenship} options={[{ value: "WNI", label: "WNI" }, { value: "WNA", label: "WNA" }]} />
      </label>
      {isWna ? (
        <FormField label="Nomor paspor" name="nomor_paspor" required defaultValue={employee?.passportNumber} />
      ) : (
        <FormField label="NIK" name="nik" required defaultValue={employee?.nik} />
      )}
    </>}
    {!basicOnly && <>
      <label className="space-y-1.5 text-sm">
        <span className={FIELD_LABEL_CLASS}>Status pernikahan</span>
        <StyledSelect
          name="status_pernikahan"
          value={maritalStatus}
          onChange={setMaritalStatus}
          options={["Belum menikah", "Menikah", "Cerai hidup", "Cerai mati"].map((value) => ({ value, label: value }))}
        />
      </label>
      <label className="space-y-1.5 text-sm">
        <span className={FIELD_LABEL_CLASS}>Agama</span>
        <StyledSelect
          name="agama"
          value={religion}
          onChange={setReligion}
          options={["Islam", "Kristen Protestan", "Katolik", "Hindu", "Buddha", "Konghucu", "Lainnya"].map((value) => ({ value, label: value }))}
        />
      </label>
      <FormField label="Email pribadi" name="email_pribadi" type="email" required={false} defaultValue={employee?.personalEmail} />
      <FormField label="Email perusahaan" name="email_perusahaan" type="email" required={false} defaultValue={employee?.companyEmail} />
    </>}
  </>;
}

type RegionOption = { code: string; name: string };
const INDONESIAN_PROVINCES: RegionOption[] = [
  ["11", "Aceh"], ["12", "Sumatera Utara"], ["13", "Sumatera Barat"], ["14", "Riau"], ["15", "Jambi"], ["16", "Sumatera Selatan"], ["17", "Bengkulu"], ["18", "Lampung"], ["19", "Kepulauan Bangka Belitung"], ["21", "Kepulauan Riau"], ["31", "DKI Jakarta"], ["32", "Jawa Barat"], ["33", "Jawa Tengah"], ["34", "Daerah Istimewa Yogyakarta"], ["35", "Jawa Timur"], ["36", "Banten"], ["51", "Bali"], ["52", "Nusa Tenggara Barat"], ["53", "Nusa Tenggara Timur"], ["61", "Kalimantan Barat"], ["62", "Kalimantan Tengah"], ["63", "Kalimantan Selatan"], ["64", "Kalimantan Timur"], ["65", "Kalimantan Utara"], ["71", "Sulawesi Utara"], ["72", "Sulawesi Tengah"], ["73", "Sulawesi Selatan"], ["74", "Sulawesi Tenggara"], ["75", "Gorontalo"], ["76", "Sulawesi Barat"], ["81", "Maluku"], ["82", "Maluku Utara"], ["91", "Papua Barat"], ["92", "Papua Barat Daya"], ["93", "Papua"], ["94", "Papua Selatan"], ["95", "Papua Tengah"], ["96", "Papua Pegunungan"],
].map(([code, name]) => ({ code, name }));
function parseRegionOptions(value: unknown): RegionOption[] { const html = typeof value === "object" && value !== null && "opt" in value ? String((value as { opt?: unknown }).opt ?? "") : ""; return Array.from(html.matchAll(/<option value='([^']+)'>([^<]+)<\/option>/g)).map((m) => ({ code: m[1], name: m[2].trim() })); }
function AddressFields({ employee }: { employee?: Employee }) {
  const [country, setCountry] = useState(employee?.country ?? "Indonesia"); const [provinces, setProvinces] = useState<RegionOption[]>([]); const [cities, setCities] = useState<RegionOption[]>([]); const [districts, setDistricts] = useState<RegionOption[]>([]); const [provinceCode, setProvinceCode] = useState(""); const [cityCode, setCityCode] = useState(""); const [provinceValue, setProvinceValue] = useState(employee?.province ?? ""); const [cityValue, setCityValue] = useState(employee?.city ?? ""); const [districtValue, setDistrictValue] = useState(employee?.district ?? ""); const isIndonesia = country.toLowerCase() === "indonesia";
  useEffect(() => { if (isIndonesia) setProvinces(INDONESIAN_PROVINCES); }, [isIndonesia]);
  useEffect(() => { if (!isIndonesia || !provinceCode) { setCities([]); return; } let cancelled = false; fetch(`/api/wilayah?id=${provinceCode}`).then((r) => r.json()).then((d) => { if (!cancelled) setCities(parseRegionOptions(d)); }); return () => { cancelled = true; }; }, [isIndonesia, provinceCode]);
  useEffect(() => { if (!isIndonesia || !cityCode) { setDistricts([]); return; } let cancelled = false; fetch(`/api/wilayah?id=${cityCode}`).then((r) => r.json()).then((d) => { if (!cancelled) setDistricts(parseRegionOptions(d)); }); return () => { cancelled = true; }; }, [isIndonesia, cityCode]);
  useEffect(() => { const match = provinces.find((x) => x.name === provinceValue || x.code === provinceValue); if (isIndonesia && match && !provinceCode) setProvinceCode(match.code); }, [isIndonesia, provinces, provinceValue, provinceCode]);
  useEffect(() => { const match = cities.find((x) => x.name === cityValue || x.code === cityValue); if (match && !cityCode) setCityCode(match.code); }, [cities, cityValue, cityCode]);
  const cls = "h-9 w-full appearance-none rounded-lg border border-input bg-background px-3 pr-9 text-sm text-foreground shadow-sm outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";
  const select = (label: string, name: string, value: string, options: RegionOption[], disabled: boolean, onChange: (value: string) => void) => <label className="space-y-1.5 text-sm"><span className={FIELD_LABEL_CLASS}>{label}</span><SearchableSelect name={name} value={value} disabled={disabled} onChange={onChange} options={options.map((option) => ({ value: option.code, label: option.name }))} /></label>;
  const countryOptions = ["Indonesia", "Malaysia", "Singapura", "Turki", "Arab Saudi", "Jepang", "Korea Selatan", "Amerika Serikat", "Australia", "Lainnya"].map((value) => ({ value, label: value === "Lainnya" ? "Negara lainnya" : value }));
  return <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2"><label className="space-y-1.5 text-sm"><span className={FIELD_LABEL_CLASS}>Negara</span><SearchableSelect name="negara" value={country || "Indonesia"} onChange={(value) => { setCountry(value); setProvinceCode(""); setCityCode(""); setProvinceValue(""); setCityValue(""); setDistrictValue(""); }} options={countryOptions} /></label>{isIndonesia ? <>{select("Provinsi","provinsi",provinceCode,provinces,false,(v) => { const x=provinces.find((o)=>o.code===v); setProvinceCode(v); setProvinceValue(x?.name??""); setCityCode(""); setCityValue(""); setDistrictValue(""); })}{select("Kabupaten/Kota","kabupaten_kota",cityCode,cities,!provinceCode,(v) => { const x=cities.find((o)=>o.code===v); setCityCode(v); setCityValue(x?.name??""); setDistrictValue(""); })}{select("Kecamatan","kecamatan",districtValue,districts,!cityCode,(v: string) => setDistrictValue(districts.find((o)=>o.code===v)?.name??""))}</> : <><FormField label="Provinsi" name="provinsi" required={false} defaultValue={provinceValue} /><FormField label="Kabupaten/Kota" name="kabupaten_kota" required={false} defaultValue={cityValue} /><FormField label="Kecamatan" name="kecamatan" required={false} defaultValue={districtValue} /></>}<FormField label="Kelurahan/Desa" name="kelurahan_desa" required={false} defaultValue={employee?.village} /><FormField label="RT/RW" name="rt_rw" required={false} defaultValue={employee?.rtRw} /><FormField label="Kode pos" name="kode_pos" required={false} defaultValue={employee?.postalCode} /></div>;
}
function FileFields({ employee }: { employee?: Employee }) {
  return <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2"><label className="space-y-1.5 text-sm"><span className="font-medium">Dokumen KTP/Paspor</span><input name="dokumen_ktp" type="file" accept="image/*,.pdf" className={`${FIELD_CONTROL_CLASS} file:mr-3 file:border-0 file:bg-transparent file:text-xs file:font-medium`} />{employee?.ktpDocument && <a className="text-xs text-primary" href={employee.ktpDocument} target="_blank">Lihat dokumen</a>}</label><label className="space-y-1.5 text-sm"><span className="font-medium">Foto profil</span><input name="foto_profil" type="file" accept="image/*" className={`${FIELD_CONTROL_CLASS} file:mr-3 file:border-0 file:bg-transparent file:text-xs file:font-medium`} />{employee?.profilePhoto && <a className="text-xs text-primary" href={employee.profilePhoto} target="_blank">Lihat foto</a>}</label></div>;
}

function DetailItem({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value?: string;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : ""}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 break-words font-medium">{value || "Belum diisi"}</p>
    </div>
  );
}

function toDateInputValue(value?: string) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function normalizeIndonesianPhone(value: string) {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");

  if (trimmed.startsWith("+62") || digits.startsWith("62")) {
    return `+62${digits.slice(2)}`;
  }
  if (digits.startsWith("0")) {
    return `+62${digits.slice(1)}`;
  }
  return digits ? `+62${digits}` : "";
}

function getFieldValidation(name: string, value: string) {
  if (name === "nik" && value.length > 0 && value.length !== 16) {
    return "NIK harus terdiri dari 16 digit.";
  }
  if (
    name === "email" &&
    value.length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  ) {
    return "Format email tidak valid. Gunakan contoh nama@domain.com.";
  }
  return "";
}

function FormField({
  label,
  name,
  placeholder,
  type = "text",
  required = true,
  defaultValue,
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  const initialValue = defaultValue ?? "";
  const [value, setValue] = useState(initialValue);
  const [validationMessage, setValidationMessage] = useState(
    getFieldValidation(name, initialValue),
  );
  const isPhone = name === "no_wa" || name === "no_tlp";
  const isNik = name === "nik";

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextValue = isPhone
      ? normalizeIndonesianPhone(event.target.value)
      : isNik
        ? event.target.value.replace(/\D/g, "").slice(0, 16)
        : event.target.value;
    const message = getFieldValidation(name, nextValue);
    setValue(nextValue);
    setValidationMessage(message);
    event.target.setCustomValidity(message);
  }

  return (
    <label className="space-y-1.5 text-sm">
      <span className={FIELD_LABEL_CLASS}>{label}</span>
      <input
        required={required}
        name={name}
        type={type}
        inputMode={
          isPhone || isNik ? "numeric" : type === "email" ? "email" : undefined
        }
        maxLength={isNik ? 16 : undefined}
        pattern={isNik ? "[0-9]{16}" : undefined}
        title={isNik ? "NIK harus terdiri dari 16 digit." : undefined}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        className={`${FIELD_CONTROL_CLASS} ${validationMessage ? "border-red-400 focus:border-red-500 focus:ring-red-500/30" : ""}`}
      />
      {validationMessage && (
        <span className="block text-xs text-red-600">{validationMessage}</span>
      )}
    </label>
  );
}

function FilterMenu({
  label,
  options,
  onChange,
}: {
  label: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-9 items-center gap-2 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30">
        <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
        {label}
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {options.map((option) => (
          <DropdownMenuItem key={option} onClick={() => onChange(option)}>
            {option}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
