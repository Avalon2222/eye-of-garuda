/**
 * Bandingkan dua negara di tabel belanja kawasan (panel Data & budget): belanja USD, % PDB, personel aktif,
 * dan belanja per personel, lengkap dengan rasionya. Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

import { belanjaPerPersonel, type BarisKawasan } from "./tabelData";

export type MetrikBanding = "usd" | "pdb" | "personel" | "per_personel";
export const METRIK_BANDING: readonly MetrikBanding[] = ["usd", "pdb", "personel", "per_personel"];

/** Negara pertama yang dipilih kalau pengunjung belum memilih apa pun. */
export const NEGARA_ACUAN = "Indonesia";

export interface BarisBanding {
  metrik: MetrikBanding;
  a: number | null;
  b: number | null;
  /** b dibagi a; null kalau salah satu kosong atau a nol. */
  rasio: number | null;
  /** Siapa yang lebih besar; null kalau salah satu kosong. */
  unggul: "a" | "b" | "sama" | null;
}

export interface HasilBanding {
  a: BarisKawasan;
  b: BarisKawasan;
  baris: BarisBanding[];
}

/** Nilai satu metrik; null kalau kosong atau bukan angka. */
export function nilaiMetrik(d: BarisKawasan, metrik: MetrikBanding): number | null {
  const v = metrik === "usd" ? d.usd_miliar : metrik === "pdb" ? d.persen_pdb : metrik === "personel" ? d.personel_ribu : belanjaPerPersonel(d);
  return v != null && Number.isFinite(v) ? v : null;
}

/** Rasio b/a dan siapa yang unggul untuk satu metrik. */
export function bandingkanMetrik(metrik: MetrikBanding, a: BarisKawasan, b: BarisKawasan): BarisBanding {
  const na = nilaiMetrik(a, metrik);
  const nb = nilaiMetrik(b, metrik);
  if (na == null || nb == null) return { metrik, a: na, b: nb, rasio: null, unggul: null };
  const unggul = na === nb ? "sama" : nb > na ? "b" : "a";
  return { metrik, a: na, b: nb, rasio: na === 0 ? null : nb / na, unggul };
}

/** Cari negara menurut nama, tidak peka huruf besar dan spasi tepi. */
export function cariNegara<T extends BarisKawasan>(data: T[], nama: string): T | null {
  const n = nama.trim().toLowerCase();
  return data.find((d) => d.negara.trim().toLowerCase() === n) ?? null;
}

/** Perbandingan lengkap dua negara; null kalau salah satu tidak ada di data. */
export function bandingkanNegara(data: BarisKawasan[], namaA: string, namaB: string): HasilBanding | null {
  const a = cariNegara(data, namaA);
  const b = cariNegara(data, namaB);
  if (!a || !b) return null;
  return { a, b, baris: METRIK_BANDING.map((m) => bandingkanMetrik(m, a, b)) };
}

/**
 * Pasangan awal: Indonesia (atau negara pertama di data) melawan negara lain dengan belanja terbesar.
 * Data dengan satu negara dibandingkan dengan dirinya sendiri; data kosong -> null.
 */
export function pasanganBawaan(data: BarisKawasan[]): [string, string] | null {
  if (data.length === 0) return null;
  const acuan = cariNegara(data, NEGARA_ACUAN) ?? data[0];
  const lawan = [...data]
    .filter((d) => d.negara !== acuan.negara)
    .sort((x, y) => (nilaiMetrik(y, "usd") ?? -1) - (nilaiMetrik(x, "usd") ?? -1) || x.negara.localeCompare(y.negara))[0];
  return [acuan.negara, (lawan ?? acuan).negara];
}

/** Daftar nama negara urut abjad untuk kotak pilihan. */
export function daftarNegara(data: BarisKawasan[]): string[] {
  return [...new Set(data.map((d) => d.negara))].sort((a, b) => a.localeCompare(b));
}
