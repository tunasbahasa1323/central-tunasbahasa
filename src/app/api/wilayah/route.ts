import { NextRequest, NextResponse } from "next/server";

const WILAYAH_ENDPOINT = "https://wilayah.cahyadsn.com/apps/inc/geo_ajax.php";
const REGION_API = "https://www.emsifa.com/api-wilayah-indonesia/api";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !/^\d+(\.\d+)*$/.test(id) || id.length > 13) {
    return NextResponse.json({ status: false, error: "Kode wilayah tidak valid" }, { status: 400 });
  }

  try {
    const level = id.split(".").length;
    const endpoint = level === 1
      ? `${REGION_API}/regencies/${id}.json`
      : level === 2
        ? `${REGION_API}/districts/${id.replace(".", "")}.json`
        : `${WILAYAH_ENDPOINT}?id=${encodeURIComponent(id)}`;
    const response = await fetch(endpoint, { next: { revalidate: 86400 } });
    if (!response.ok) {
      return NextResponse.json({ status: false, error: "Data wilayah tidak tersedia" }, { status: response.status });
    }
    const payload = await response.json();
    if (level <= 2 && Array.isArray(payload)) {
      return NextResponse.json({
        status: true,
        opt: payload.map((item: { id: string; name: string }) => {
          const digits = item.id.replace(/\D/g, "");
          const code = level === 1 ? `${digits.slice(0, 2)}.${digits.slice(2)}` : `${digits.slice(0, 4)}.${digits.slice(4)}`;
          return `<option value='${code}'>${item.name}</option>`;
        }).join(""),
      });
    }
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ status: false, error: "Layanan data wilayah sedang tidak tersedia" }, { status: 502 });
  }
}
