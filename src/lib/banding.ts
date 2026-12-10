/**
 * Bandingkan dua negara di tabel belanja kawasan (panel Data & budget): belanja USD, % PDB, personel aktif,
 * dan belanja per personel, lengkap dengan rasionya. Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

import { formatAngka, terjemah, type KunciKamus, type Lang } from "./i18n";
import { belanjaPerPersonel, keCsv, type BarisKawasan } from "./tabelData";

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

const KUNCI_METRIK: Record<MetrikBanding, KunciKamus> = {
  usd: "compare_usd",
  pdb: "compare_gdp",
  personel: "compare_personnel",
  per_personel: "compare_per_personnel",
};

/** Label metrik dalam bahasa aktif. */
export function labelMetrik(metrik: MetrikBanding, lang: Lang): string {
  return terjemah(lang, KUNCI_METRIK[metrik]);
}

/** Jumlah desimal yang pantas per metrik: USD dan % PDB satu angka, personel bulat. */
export function desimalMetrik(metrik: MetrikBanding): number {
  return metrik === "personel" || metrik === "per_personel" ? 0 : 1;
}

/** Nilai metrik sebagai teks ikut bahasa; strip untuk yang kosong. */
export function teksNilai(nilai: number | null, metrik: MetrikBanding, lang: Lang): string {
  return nilai == null ? "–" : formatAngka(nilai, lang, desimalMetrik(metrik));
}

/** Rasio sebagai "1,4×"; strip kalau tidak bisa dihitung. */
export function teksRasio(rasio: number | null, lang: Lang): string {
  if (rasio == null || !Number.isFinite(rasio)) return "–";
  return `${formatAngka(rasio, lang, rasio >= 10 ? 0 : 1)}×`;
}

/** Satu kalimat ringkas untuk pembaca layar dan Garuda AI. */
export function teksBanding(hasil: HasilBanding, lang: Lang): string {
  const ambil = (m: MetrikBanding) => hasil.baris.find((b) => b.metrik === m)!;
  const usd = ambil("usd");
  const pdb = ambil("pdb");
  const per = ambil("per_personel");
  return terjemah(lang, "compare_summary", {
    a: hasil.a.negara,
    b: hasil.b.negara,
    usd_a: teksNilai(usd.a, "usd", lang),
    usd_b: teksNilai(usd.b, "usd", lang),
    rasio: teksRasio(usd.rasio, lang),
    pdb_a: teksNilai(pdb.a, "pdb", lang),
    pdb_b: teksNilai(pdb.b, "pdb", lang),
    per_a: teksNilai(per.a, "per_personel", lang),
    per_b: teksNilai(per.b, "per_personel", lang),
  });
}

/** CSV perbandingan: satu baris per metrik dengan label ikut bahasa dan rasio dua desimal. */
export function csvBanding(hasil: HasilBanding, lang: Lang): { nama: string; isi: string } {
  const baris = hasil.baris.map((b) => ({
    metrik: labelMetrik(b.metrik, lang),
    [hasil.a.negara]: b.a,
    [hasil.b.negara]: b.b,
    rasio: b.rasio == null ? null : Math.round(b.rasio * 100) / 100,
  }));
  const slug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    nama: `banding_${slug(hasil.a.negara)}_vs_${slug(hasil.b.negara)}.csv`,
    isi: keCsv(baris, ["metrik", hasil.a.negara, hasil.b.negara, "rasio"]),
  };
}
