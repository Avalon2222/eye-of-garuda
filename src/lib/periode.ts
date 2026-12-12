/**
 * Bandingkan dua periode impor senjata (panel data, tombol D): deret tahunan SIPRI di sipri.json dibagi menjadi
 * dua rentang tahun, lalu total TIV, nilai tiap pemasok, pangsanya, dan perubahannya ditampilkan berdampingan.
 * Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

import type { DataSipri, PemasokSipri } from "./analisis";
import { formatAngka, terjemah, type Lang } from "./i18n";
import { keCsv } from "./tabelData";

/** Rentang tahun inklusif. */
export interface Rentang {
  awal: number;
  akhir: number;
}

export interface BarisPeriode {
  negara: string;
  negara_en?: string;
  /** Total juta TIV di periode A dan B. */
  a: number;
  b: number;
  /** Pangsa (%) dari total periode; null kalau total periodenya nol. */
  pangsaA: number | null;
  pangsaB: number | null;
  selisih: number;
  /** Perubahan B relatif terhadap A dalam persen; null kalau A nol. */
  persen: number | null;
}

export interface HasilPeriode {
  a: Rentang;
  b: Rentang;
  totalA: number;
  totalB: number;
  selisih: number;
  persen: number | null;
  /** Pemasok urut dari nilai periode B terbesar, lalu periode A. */
  baris: BarisPeriode[];
}

/** Berapa pemasok ditampilkan sebelum sisanya dilipat jadi satu baris "lainnya". */
export const MAKS_BARIS = 8;

/** Tahun yang tersedia di deret SIPRI, urut naik dan unik; kosong kalau data lama tanpa deret. */
export function tahunTersedia(d: Pick<DataSipri, "tahun">): number[] {
  return [...new Set((d.tahun ?? []).filter((t) => Number.isInteger(t)))].sort((x, y) => x - y);
}

/** Tahun pemisah bawaan: paruh kedua deret mulai di sini (26 tahun 2000–2025 -> 2013). */
export function pemisahBawaan(tahun: number[]): number | null {
  if (tahun.length < 2) return null;
  return tahun[Math.ceil(tahun.length / 2)];
}

/** Dua rentang dari satu tahun pemisah: A = sebelum pemisah, B = pemisah sampai akhir. */
export function rentangDariPemisah(tahun: number[], pemisah: number): [Rentang, Rentang] | null {
  if (tahun.length < 2) return null;
  const i = tahun.indexOf(pemisah);
  if (i <= 0) return null;
  return [
    { awal: tahun[0], akhir: tahun[i - 1] },
    { awal: tahun[i], akhir: tahun[tahun.length - 1] },
  ];
}

/** "2000–2012" atau "2025" kalau satu tahun saja. */
export function labelRentang(r: Rentang): string {
  return r.awal === r.akhir ? String(r.awal) : `${r.awal}–${r.akhir}`;
}

/** Jumlah nilai deret pada tahun di dalam rentang; nilai kosong/bukan angka dihitung 0. */
export function jumlahRentang(seri: number[] | undefined, tahun: number[], r: Rentang): number {
  if (!seri) return 0;
  let total = 0;
  tahun.forEach((t, i) => {
    const v = seri[i];
    if (t >= r.awal && t <= r.akhir && typeof v === "number" && Number.isFinite(v)) total += v;
  });
  return total;
}

/** Perubahan b relatif a dalam persen; null kalau a nol (tidak terdefinisi). */
export function persenPerubahan(a: number, b: number): number | null {
  return a === 0 ? null : ((b - a) / Math.abs(a)) * 100;
}

function pangsa(nilai: number, total: number): number | null {
  return total > 0 ? (nilai / total) * 100 : null;
}

/** Nilai pemasok dalam dua rentang, pangsanya terhadap total deret negara tujuan, dan perubahannya. */
export function barisPemasok(p: PemasokSipri, tahun: number[], a: Rentang, b: Rentang, totalA: number, totalB: number): BarisPeriode {
  const na = jumlahRentang(p.seri, tahun, a);
  const nb = jumlahRentang(p.seri, tahun, b);
  return { negara: p.negara, negara_en: p.negara_en, a: na, b: nb, pangsaA: pangsa(na, totalA), pangsaB: pangsa(nb, totalB), selisih: nb - na, persen: persenPerubahan(na, nb) };
}

/**
 * Perbandingan lengkap dua rentang: total dari `total_per_tahun` (atau jumlah seri pemasok kalau tidak ada),
 * satu baris per pemasok yang punya deret, urut dari periode B terbesar. null kalau deret tahunnya tidak ada atau
 * rentangnya di luar deret.
 */
export function bandingkanPeriode(d: DataSipri, a: Rentang, b: Rentang): HasilPeriode | null {
  const tahun = tahunTersedia(d);
  if (!tahun.length) return null;
  for (const r of [a, b]) if (r.awal > r.akhir || !tahun.includes(r.awal) || !tahun.includes(r.akhir)) return null;
  const pemasok = d.pemasok.filter((p) => Array.isArray(p.seri));
  const totalSeri = d.total_per_tahun?.length === tahun.length ? d.total_per_tahun : undefined;
  const totalA = totalSeri ? jumlahRentang(totalSeri, tahun, a) : pemasok.reduce((s, p) => s + jumlahRentang(p.seri, tahun, a), 0);
  const totalB = totalSeri ? jumlahRentang(totalSeri, tahun, b) : pemasok.reduce((s, p) => s + jumlahRentang(p.seri, tahun, b), 0);
  const baris = pemasok
    .map((p) => barisPemasok(p, tahun, a, b, totalA, totalB))
    .sort((x, y) => y.b - x.b || y.a - x.a || x.negara.localeCompare(y.negara));
  return { a, b, totalA, totalB, selisih: totalB - totalA, persen: persenPerubahan(totalA, totalB), baris };
}

/** Berapa pemasok naik, turun, dan tetap dari A ke B. */
export function hitungArah(h: HasilPeriode): { naik: number; turun: number; tetap: number } {
  const arah = { naik: 0, turun: 0, tetap: 0 };
  for (const r of h.baris) arah[r.selisih > 0 ? "naik" : r.selisih < 0 ? "turun" : "tetap"] += 1;
  return arah;
}

/** Baris yang ditampilkan: MAKS_BARIS teratas plus sisanya dilipat menjadi satu baris "lainnya" (kalau ada). */
export function barisTampil(h: HasilPeriode, lang: Lang, maks = MAKS_BARIS): BarisPeriode[] {
  if (h.baris.length <= maks) return h.baris;
  const atas = h.baris.slice(0, maks);
  const sisa = h.baris.slice(maks);
  const a = sisa.reduce((s, r) => s + r.a, 0);
  const b = sisa.reduce((s, r) => s + r.b, 0);
  const nama = terjemah(lang, "period_others", { n: sisa.length });
  return [...atas, { negara: nama, negara_en: nama, a, b, pangsaA: pangsa(a, h.totalA), pangsaB: pangsa(b, h.totalB), selisih: b - a, persen: persenPerubahan(a, b) }];
}

/** Nama pemasok sesuai bahasa. */
export function namaPemasok(r: Pick<BarisPeriode, "negara" | "negara_en">, lang: Lang): string {
  return lang === "en" && r.negara_en ? r.negara_en : r.negara;
}

/** "+12%" · "−8%" · "0%" · "—" kalau tidak terdefinisi (pembagi nol). Tanda minus tipografis supaya rapi di tabel. */
export function teksPersen(persen: number | null, lang: Lang): string {
  if (persen == null || !Number.isFinite(persen)) return "—";
  const bulat = Math.round(persen);
  if (bulat === 0) return "0%";
  return `${bulat > 0 ? "+" : "−"}${formatAngka(Math.abs(bulat), lang)}%`;
}

/** Selisih bertanda: "+1.234" / "−56" / "0". */
export function teksSelisih(selisih: number, lang: Lang): string {
  const bulat = Math.round(selisih);
  if (bulat === 0) return "0";
  return `${bulat > 0 ? "+" : "−"}${formatAngka(Math.abs(bulat), lang)}`;
}

/** Satu kalimat ringkasan untuk pembaca layar dan ekspor. */
export function teksPeriode(h: HasilPeriode, lang: Lang): string {
  const arah = hitungArah(h);
  return terjemah(lang, "period_summary", {
    a: labelRentang(h.a),
    b: labelRentang(h.b),
    ta: formatAngka(h.totalA, lang),
    tb: formatAngka(h.totalB, lang),
    persen: teksPersen(h.persen, lang),
    naik: arah.naik,
    turun: arah.turun,
  });
}

/** CSV dengan angka mentah (semua pemasok, bukan hanya yang ditampilkan) plus baris total di atas. */
export function csvPeriode(h: HasilPeriode, lang: Lang): { nama: string; isi: string } {
  const bulat2 = (v: number | null) => (v == null ? null : Math.round(v * 100) / 100);
  const total = { pemasok: terjemah(lang, "period_total"), a: h.totalA, b: h.totalB, pangsa_a: 100, pangsa_b: 100, selisih: h.selisih, perubahan_persen: bulat2(h.persen) };
  const baris = h.baris.map((r) => ({ pemasok: namaPemasok(r, lang), a: r.a, b: r.b, pangsa_a: bulat2(r.pangsaA), pangsa_b: bulat2(r.pangsaB), selisih: r.selisih, perubahan_persen: bulat2(r.persen) }));
  const isi = keCsv([total, ...baris], ["pemasok", "a", "b", "pangsa_a", "pangsa_b", "selisih", "perubahan_persen"])
    .replace("pemasok,a,b,", `pemasok,tiv_${h.a.awal}_${h.a.akhir},tiv_${h.b.awal}_${h.b.akhir},`);
  return { nama: `sipri_periode_${h.a.awal}-${h.a.akhir}_vs_${h.b.awal}-${h.b.akhir}.csv`, isi };
}
