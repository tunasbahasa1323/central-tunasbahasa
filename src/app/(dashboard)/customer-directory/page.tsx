export default function CustomerDirectoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Customer Directory
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Data customer dari seluruh anak perusahaan.
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
        Data customer akan ditampilkan di halaman ini.
      </div>
    </div>
  );
}
