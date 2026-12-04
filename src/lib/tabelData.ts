/**
 * Hitungan kecil untuk panel Data & budget: perubahan anggaran, peringkat kawasan, dan ringkasan alutsista.
 * Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

export interface BarisAnggaran {
  tahun: number;
  rp_triliun: number;
  keyakinan?: string;
}

export interface PerubahanTahun {
  tahun: number;
  /** Persen perubahan dari tahun tepat sebelumnya; null untuk tahun pertama atau tahun yang bolong. */
  persen: number | null;
}

/** Perubahan pagu dari tahun sebelumnya (persen). Hanya tahun yang tepat berurutan yang dibandingkan. */
export function perubahanTahunan(data: BarisAnggaran[]): PerubahanTahun[] {
  const urut = data.filter((d) => Number.isFinite(d.tahun) && Number.isFinite(d.rp_triliun)).sort((a, b) => a.tahun - b.tahun);
  return urut.map((d, i) => {
    const lalu = urut[i - 1];
    const sah = lalu && lalu.tahun === d.tahun - 1 && lalu.rp_triliun > 0;
    return { tahun: d.tahun, persen: sah ? (d.rp_triliun / lalu.rp_triliun - 1) * 100 : null };
  });
}

/** Tahun dengan kenaikan dan penurunan terbesar, atau null kalau tidak ada yang naik/turun. */
export function lonjakanTerbesar(data: BarisAnggaran[]): { naik: PerubahanTahun | null; turun: PerubahanTahun | null } {
  const ada = perubahanTahunan(data).filter((p): p is PerubahanTahun & { persen: number } => p.persen != null);
  const naik = ada.filter((p) => p.persen > 0).sort((a, b) => b.persen - a.persen || a.tahun - b.tahun)[0] ?? null;
  const turun = ada.filter((p) => p.persen < 0).sort((a, b) => a.persen - b.persen || a.tahun - b.tahun)[0] ?? null;
  return { naik, turun };
}

/**
 * Pertumbuhan majemuk per tahun (CAGR, persen) dari tahun pertama ke tahun terakhir yang datanya cukup yakin.
 * Tahun berkeyakinan "rendah" (usulan yang belum disahkan) tidak dipakai sebagai titik akhir.
 */
export function cagrAnggaran(data: BarisAnggaran[]): { dari: number; sampai: number; persen: number } | null {
  const sah = data
    .filter((d) => d.keyakinan !== "rendah" && Number.isFinite(d.tahun) && d.rp_triliun > 0)
    .sort((a, b) => a.tahun - b.tahun);
  if (sah.length < 2) return null;
  const awal = sah[0];
  const akhir = sah[sah.length - 1];
  const tahun = akhir.tahun - awal.tahun;
  if (tahun <= 0) return null;
  return { dari: awal.tahun, sampai: akhir.tahun, persen: ((akhir.rp_triliun / awal.rp_triliun) ** (1 / tahun) - 1) * 100 };
}

export interface BarisKawasan {
  negara: string;
  usd_miliar: number;
  persen_pdb: number;
  personel_ribu?: number;
}

/**
 * Peringkat satu negara di kawasan menurut belanja (USD) dan % PDB, 1 = tertinggi. Nilai yang sama berbagi
 * peringkat (1, 2, 2, 4). Null kalau negaranya tidak ada atau nilainya kosong.
 */
export function peringkatKawasan(data: BarisKawasan[], negara: string): { usd: number; pdb: number; dari: number } | null {
  const target = data.find((d) => d.negara === negara);
  if (!target || !Number.isFinite(target.usd_miliar) || !Number.isFinite(target.persen_pdb)) return null;
  const sah = data.filter((d) => Number.isFinite(d.usd_miliar) && Number.isFinite(d.persen_pdb));
  return {
    usd: 1 + sah.filter((d) => d.usd_miliar > target.usd_miliar).length,
    pdb: 1 + sah.filter((d) => d.persen_pdb > target.persen_pdb).length,
    dari: sah.length,
  };
}

export type KunciKawasan = "usd" | "pdb" | "personel";

/**
 * Belanja per personel aktif dalam ribu USD per orang (USD miliar / ribu personel x 1.000).
 * Null kalau jumlah personelnya kosong atau nol.
 */
export function belanjaPerPersonel(d: BarisKawasan): number | null {
  const p = d.personel_ribu;
  if (p == null || !Number.isFinite(p) || p <= 0 || !Number.isFinite(d.usd_miliar)) return null;
  return (d.usd_miliar / p) * 1000;
}

/** Nilai yang dipakai untuk mengurutkan dan menggambar batang kawasan. */
export function nilaiKawasan(d: BarisKawasan, kunci: KunciKawasan): number {
  const v = kunci === "usd" ? d.usd_miliar : kunci === "pdb" ? d.persen_pdb : belanjaPerPersonel(d);
  return v != null && Number.isFinite(v) ? v : 0;
}

/** Negara diurutkan dari nilai terbesar menurut `kunci`; seri menurut nama supaya urutannya stabil. */
export function urutKawasan<T extends BarisKawasan>(data: T[], kunci: KunciKawasan): T[] {
  return [...data].sort((a, b) => nilaiKawasan(b, kunci) - nilaiKawasan(a, kunci) || a.negara.localeCompare(b.negara));
}

export interface BarisAlutsista {
  matra: string;
  nama: string;
  jumlah: number | null;
  status: string;
}

export interface RingkasMatra {
  matra: string;
  jenis: number;
  aktif: number;
  pengadaan: number;
}

/**
 * Per matra: jumlah jenis alutsista, unit aktif, dan unit yang masih dipesan/dibangun.
 * Status yang diawali "aktif" dihitung aktif; selain itu masuk pengadaan. Jumlah kosong dihitung 0.
 * Urutan AD, AL, AU lalu matra lain menurut abjad.
 */
export function ringkasMatra(data: BarisAlutsista[]): RingkasMatra[] {
  const peta = new Map<string, RingkasMatra>();
  for (const a of data) {
    const m = (a.matra || "").trim() || "?";
    const r = peta.get(m) ?? { matra: m, jenis: 0, aktif: 0, pengadaan: 0 };
    const n = a.jumlah != null && Number.isFinite(a.jumlah) ? a.jumlah : 0;
    r.jenis += 1;
    if ((a.status || "").trim().toLowerCase().startsWith("aktif")) r.aktif += n;
    else r.pengadaan += n;
    peta.set(m, r);
  }
  const urutan = ["AD", "AL", "AU"];
  const posisi = (m: string) => (urutan.includes(m) ? urutan.indexOf(m) : urutan.length);
  return [...peta.values()].sort((a, b) => posisi(a.matra) - posisi(b.matra) || a.matra.localeCompare(b.matra));
}

/** Alutsista satu matra saja; matra null berarti semua. Pencocokan tidak peka huruf besar-kecil dan spasi tepi. */
export function saringAlutsista<T extends BarisAlutsista>(data: T[], matra: string | null): T[] {
  if (!matra) return data;
  const m = matra.trim().toUpperCase();
  return data.filter((a) => (a.matra || "").trim().toUpperCase() === m);
}

/**
 * Baris objek jadi teks CSV dengan kolom sesuai urutan `kolom`. Sel yang memuat koma, kutip, atau baris baru
 * dibungkus kutip ganda; nilai kosong (null/undefined/NaN) jadi sel kosong. Diawali BOM supaya Excel
 * membaca huruf non-ASCII dengan benar. Teks yang diawali = + - @ (bukan angka) diberi awalan kutip tunggal
 * supaya tidak dijalankan sebagai rumus saat dibuka di Excel/Sheets (CSV injection).
 */
export function keCsv<T extends object>(baris: T[], kolom: (keyof T & string)[]): string {
  const sel = (v: unknown): string => {
    if (v == null || (typeof v === "number" && !Number.isFinite(v))) return "";
    let s = String(v);
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(s) && !Number.isFinite(Number(s))) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const isi = baris.map((b) => kolom.map((k) => sel(b[k])).join(","));
  return "﻿" + [kolom.join(","), ...isi].join("\n") + "\n";
}

/**
 * CSV perbandingan kawasan dengan urutan yang sedang dilihat, plus kolom belanja per personel (ribu USD)
 * yang di layar hanya muncul sebagai teks. Nama berkas ikut menyebut urutannya.
 */
export function csvKawasan<T extends BarisKawasan & { keyakinan?: string; sumber?: string }>(
  data: T[],
  kunci: KunciKawasan,
): { nama: string; isi: string } {
  const baris = urutKawasan(data, kunci).map((d) => {
    const per = belanjaPerPersonel(d);
    return {
      negara: d.negara,
      usd_miliar: d.usd_miliar,
      persen_pdb: d.persen_pdb,
      personel_ribu: d.personel_ribu,
      per_personel_ribu_usd: per == null ? null : Math.round(per * 10) / 10,
      keyakinan: d.keyakinan,
      sumber: d.sumber,
    };
  });
  const kolom = ["negara", "usd_miliar", "persen_pdb", "personel_ribu", "per_personel_ribu_usd", "keyakinan", "sumber"] as const;
  return { nama: `perbandingan_kawasan_${kunci}.csv`, isi: keCsv(baris, [...kolom]) };
}

/**
 * Nama berkas CSV alutsista: "alutsista.csv" untuk semua matra, "alutsista_tni-al.csv" kalau tabelnya
 * sedang disaring, supaya unduhan yang tersaring tidak tertukar dengan daftar lengkap.
 */
export function namaBerkasAlutsista(matra: string | null): string {
  const slug = (matra ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug ? `alutsista_${slug}.csv` : "alutsista.csv";
}
