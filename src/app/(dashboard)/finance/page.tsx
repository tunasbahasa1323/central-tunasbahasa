"use client";

import { useState } from "react";
import { BarChart3, TrendingUp, WalletCards } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const metrics = [
  { label: "Pendapatan operasional", value: "Rp 32.400.000", icon: BarChart3 },
  { label: "Pembayaran diterima", value: "Rp 24.600.000", icon: WalletCards },
  { label: "Profit kotor", value: "Rp 18.100.000", icon: TrendingUp },
];

export default function FinancePage() {
  const [range, setRange] = useState("6 bulan");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-sm font-medium text-primary">Operasional</p>
          <h1 className="text-2xl font-semibold tracking-tight">Keuangan</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pantau ringkasan pendapatan dan arus kas operasional.</p>
        </div>
        <select value={range} onChange={(event) => setRange(event.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option>3 bulan</option>
          <option>6 bulan</option>
          <option>1 tahun</option>
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label}><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-xl font-semibold">{value}</p></div><Icon className="h-6 w-6 text-primary" /></div></CardContent></Card>
        ))}
      </div>
      <Card><CardContent className="p-6"><h2 className="text-base font-semibold">Aktivitas keuangan</h2><p className="mt-1 text-sm text-muted-foreground">Ringkasan periode {range.toLowerCase()} akan ditampilkan di sini.</p><div className="mt-6 h-32 rounded-lg bg-muted/40" /></CardContent></Card>
    </div>
  );
}