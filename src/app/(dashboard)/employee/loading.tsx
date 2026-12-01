export default function EmployeeLoading() {
  return (
    <div className="space-y-6" aria-label="Memuat data karyawan">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="h-24 animate-pulse rounded-xl bg-muted" />
      <div className="h-96 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
