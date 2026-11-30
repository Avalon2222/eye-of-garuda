/** Pencarian objek di palet Search (Ctrl+K). */

import type { LayerId } from "./layers";

export interface EntriCari {
  id: string;
  lapisan: LayerId;
  nama: string;
  sub: string;
  lon: number;
  lat: number;
  props: Record<string, unknown>;
}

/** Kelompok hasil: wilayah (pulau, laut, ZEE, ALKI) > markas > insiden > fasilitas & lainnya. */
const GRUP_CARI: Partial<Record<LayerId, number>> = {
  batas: 4,
  zee: 4,
  alki: 4,
  tni: 3,
  asing: 3,
  kapalselam: 3,
  insiden: 2,
};

function rapikan(t: string | null | undefined): string {
  // Fitur GeoJSON tanpa nama/sub (null) jangan sampai membuat seluruh pencarian error.
  return String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Nama tanpa keterangan dalam kurung: "Lanal Ranai (Natuna)" -> "lanal ranai". */
function namaInti(n: string): string {
  return n.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
}

/**
 * Skor pencarian (makin besar makin atas). Urutan: nama persis > pulau/wilayah > markas > insiden >
 * fasilitas (kabel, pelabuhan, bandara). Kecocokan di nama selalu di atas kecocokan di keterangan.
 */
export function skorCari(q: string, e: Pick<EntriCari, "nama" | "sub" | "lapisan">): number {
  const n = rapikan(e.nama);
  const qq = rapikan(q);
  if (!qq) return 0;
  const grup = GRUP_CARI[e.lapisan] ?? 1;
  if (n === qq || namaInti(n) === qq) return 1000 + grup;
  const awalKata = (k: string) => new RegExp(`(^|[\\s(/-])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(n);
  let cocok = 0;
  if (n.startsWith(qq)) cocok = 3;
  else if (awalKata(qq)) cocok = 2;
  else if (n.includes(qq)) cocok = 1;
  // "lanud ranai" harus menemukan "Lanud Raden Sadjad (Ranai)": tiap kata kueri ada di nama walau tidak
  // berdampingan. Dulu kueri dua kata seperti itu hanya kena kalau kebetulan muncul di keterangan.
  else {
    const kata = qq.split(" ");
    if (kata.length >= 2 && kata.every(awalKata)) cocok = 0.5;
  }
  if (cocok) return 100 + grup * 10 + cocok;
  if (rapikan(e.sub).includes(qq)) return grup;
  return 0;
}

/** Hasil pencarian terurut (dipakai palet dan tes). */
export function cariEntri(q: string, indeks: EntriCari[], maks = 14): EntriCari[] {
  // slice(0, -1) berarti "semua kecuali yang terakhir", jadi maks negatif atau NaN dianggap 0.
  maks = Number.isFinite(maks) ? Math.max(0, Math.floor(maks)) : 0;
  // Tanpa kata kunci: tampilkan beberapa entri awal, tetapi tetap hormati batas `maks` dari pemanggil.
  if (!rapikan(q)) return indeks.slice(0, Math.min(12, maks));
  return indeks
    .map((e) => ({ e, s: skorCari(q, e) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (a.e.nama ?? "").length - (b.e.nama ?? "").length || (a.e.nama ?? "").localeCompare(b.e.nama ?? ""))
    .slice(0, maks)
    .map((x) => x.e);
}

export interface PotonganSorot {
  teks: string;
  cocok: boolean;
}

/**
 * Pecah `teks` menjadi potongan biasa dan potongan yang cocok dengan kata-kata kueri, untuk ditebalkan di
 * hasil pencarian. Tidak peka huruf besar; rentang yang tumpang tindih digabung.
 */
export function potongSorot(teks: string | null | undefined, q: string): PotonganSorot[] {
  const asli = String(teks ?? "");
  const kecil = asli.toLowerCase();
  const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
  // Beberapa huruf (mis. "İ") berubah panjang saat dikecilkan; indeksnya tidak bisa dipakai lagi.
  if (!asli || !kata.length || kecil.length !== asli.length) return asli ? [{ teks: asli, cocok: false }] : [];
  const rentang: [number, number][] = [];
  for (const k of kata) {
    for (let i = kecil.indexOf(k); i !== -1; i = kecil.indexOf(k, i + k.length)) rentang.push([i, i + k.length]);
  }
  rentang.sort((a, b) => a[0] - b[0]);
  const gabung: [number, number][] = [];
  for (const r of rentang) {
    const akhir = gabung[gabung.length - 1];
    if (akhir && r[0] <= akhir[1]) akhir[1] = Math.max(akhir[1], r[1]);
    else gabung.push([...r]);
  }
  const hasil: PotonganSorot[] = [];
  let pos = 0;
  for (const [a, b] of gabung) {
    if (a > pos) hasil.push({ teks: asli.slice(pos, a), cocok: false });
    hasil.push({ teks: asli.slice(a, b), cocok: true });
    pos = b;
  }
  if (pos < asli.length) hasil.push({ teks: asli.slice(pos), cocok: false });
  return hasil;
}
