/**
 * Kamus data: ringkasan setiap kolom di tabel panel data (anggaran Indonesia, belanja kawasan, alutsista).
 *
 * Panel data menampilkan angkanya, tapi tidak menjelaskan kolomnya: `keyakinan` isinya apa, `personel_ribu`
 * kosong di berapa negara, `tahun` mulai dari kapan. Modul ini menebak jenis tiap kolom (angka, tanggal,
 * boolean, kategori, teks, kosong), menghitung baris terisi, nilai unik, rentang, dan beberapa contoh, lalu
 * bisa menuliskannya sebagai Markdown atau CSV. Semua fungsi murni supaya bisa dites dengan vitest.
 */

import { formatAngka, terjemah, type Lang } from "./i18n";
import { keCsv } from "./tabelData";

export type JenisKolom = "angka" | "tanggal" | "boolean" | "kategori" | "teks" | "kosong";
export const JENIS_KOLOM: JenisKolom[] = ["angka", "tanggal", "boolean", "kategori", "teks", "kosong"];

export type KunciTabel = "anggaran_indonesia" | "anggaran_kawasan" | "alutsista";
export const TABEL_KAMUS: KunciTabel[] = ["anggaran_indonesia", "anggaran_kawasan", "alutsista"];

/** Kolom teks dengan nilai unik sebanyak ini atau kurang, dan tiap nilai rata-rata muncul 2+ kali, dianggap kategori. */
export const MAKS_KATEGORI = 20;
export const MAKS_CONTOH = 3;
export const PANJANG_CONTOH = 40;
export const NAMA_BERKAS_KAMUS = { md: "kamus_data.md", csv: "kamus_data.csv" } as const;

const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?(Z|[+-]\d{2}:?\d{2})?$/;
const BOOLEAN = new Set(["true", "false", "ya", "tidak", "yes", "no"]);

export interface Kolom {
  nama: string;
  jenis: JenisKolom;
  terisi: number;
  kosong: number;
  unik: number;
  /** Angka untuk kolom angka, teks ISO untuk tanggal, null untuk jenis lain. */
  minimum: number | string | null;
  maksimum: number | string | null;
  /** Nilai paling sering untuk kategori/boolean, nilai pertama yang muncul untuk jenis lain. */
  contoh: string[];
}

export interface KamusTabel {
  kunci: KunciTabel;
  baris: number;
  kolom: Kolom[];
}

export type Baris = Record<string, unknown>;

/** Nilai dianggap terisi kalau bukan null/undefined, bukan teks kosong, dan bukan NaN. */
export function terisi(v: unknown): boolean {
  if (v == null) return false;
  if (typeof v === "number") return Number.isFinite(v);
  if (typeof v === "string") return v.trim() !== "";
  return true;
}

function teksNilai(v: unknown): string {
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
  if (typeof v === "object") return JSON.stringify(v);
  return String(v).replace(/\s+/g, " ").trim();
}

function potong(teks: string, panjang = PANJANG_CONTOH): string {
  return teks.length <= panjang ? teks : `${teks.slice(0, panjang - 1).trimEnd()}…`;
}

/** Jenis satu kolom dari daftar nilainya (nilai kosong diabaikan). */
export function tebakJenis(nilai: unknown[]): JenisKolom {
  const isi = nilai.filter(terisi);
  if (isi.length === 0) return "kosong";
  if (isi.every((v) => typeof v === "boolean")) return "boolean";
  if (isi.every((v) => typeof v === "number")) return "angka";
  const teks = isi.map(teksNilai);
  if (teks.every((t) => BOOLEAN.has(t.toLowerCase()))) return "boolean";
  if (teks.every((t) => POLA_TANGGAL.test(t))) return "tanggal";
  const unik = new Set(teks).size;
  if (unik <= MAKS_KATEGORI && unik * 2 <= teks.length) return "kategori";
  return "teks";
}

/** Nilai paling sering lebih dulu; seri diurutkan menurut teksnya supaya hasilnya tetap. */
function palingSering(teks: string[]): string[] {
  const hitung = new Map<string, number>();
  for (const t of teks) hitung.set(t, (hitung.get(t) ?? 0) + 1);
  return [...hitung.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
}

function unikBerurutan(teks: string[]): string[] {
  return [...new Set(teks)];
}

/** Statistik satu kolom. */
export function ringkasKolom(nama: string, nilai: unknown[]): Kolom {
  const jenis = tebakJenis(nilai);
  const isi = nilai.filter(terisi);
  const dasar = { nama, jenis, terisi: isi.length, kosong: nilai.length - isi.length };
  if (jenis === "kosong") return { ...dasar, unik: 0, minimum: null, maksimum: null, contoh: [] };
  if (jenis === "angka") {
    const angka = isi as number[];
    return {
      ...dasar,
      unik: new Set(angka).size,
      minimum: Math.min(...angka),
      maksimum: Math.max(...angka),
      contoh: unikBerurutan(angka.map(teksNilai)).slice(0, MAKS_CONTOH),
    };
  }
  const teks = isi.map(teksNilai);
  const unik = new Set(teks).size;
  const contoh = (jenis === "kategori" || jenis === "boolean" ? palingSering(teks) : unikBerurutan(teks)).slice(0, MAKS_CONTOH).map((t) => potong(t));
  if (jenis === "tanggal") {
    const urut = [...teks].sort();
    return { ...dasar, unik, minimum: urut[0], maksimum: urut[urut.length - 1], contoh };
  }
  return { ...dasar, unik, minimum: null, maksimum: null, contoh };
}

/** Nama kolom menurut urutan pertama kali muncul di baris mana pun. */
export function namaKolom(baris: Baris[]): string[] {
  const nama: string[] = [];
  for (const b of baris) for (const k of Object.keys(b)) if (!nama.includes(k)) nama.push(k);
  return nama;
}

/** Kamus satu tabel. Tabel kosong tetap dikembalikan tanpa kolom supaya ringkasannya jujur. */
export function kamusTabel(kunci: KunciTabel, baris: Baris[]): KamusTabel {
  return { kunci, baris: baris.length, kolom: namaKolom(baris).map((nama) => ringkasKolom(nama, baris.map((b) => b[nama]))) };
}

/** Kamus semua tabel yang ada, dalam urutan TABEL_KAMUS; tabel yang tidak ada dilewati. */
export function kamusSemua(t: Partial<Record<KunciTabel, Baris[]>> | null | undefined): KamusTabel[] {
  if (!t) return [];
  return TABEL_KAMUS.filter((k) => Array.isArray(t[k])).map((k) => kamusTabel(k, t[k] as Baris[]));
}

export function labelTabel(kunci: KunciTabel, lang: Lang): string {
  return terjemah(lang, `dict_tbl_${kunci}`);
}

export function labelJenis(jenis: JenisKolom, lang: Lang): string {
  return terjemah(lang, `dict_type_${jenis}`);
}

/** Jumlah angka di belakang koma yang memang ada di nilainya, paling banyak dua: 10.6 -> 1, 2.75 -> 2, 7 -> 0. */
export function jumlahDesimal(v: number): number {
  if (Number.isInteger(v)) return 0;
  const [, pecahan = ""] = String(v).split(".");
  return Math.min(2, pecahan.length);
}

/** Angka min/maks ikut pemisah ribuan bahasa aktif tanpa nol tambahan; tanggal ditulis apa adanya, null jadi "–". */
export function teksBatas(v: number | string | null, lang: Lang): string {
  if (v == null) return "–";
  if (typeof v === "string") return v;
  return formatAngka(v, lang, jumlahDesimal(v));
}

export function teksRentang(k: Kolom, lang: Lang): string {
  if (k.minimum == null || k.maksimum == null) return "–";
  const a = teksBatas(k.minimum, lang);
  const b = teksBatas(k.maksimum, lang);
  return a === b ? a : `${a} – ${b}`;
}

/** Satu kalimat per kolom untuk pembaca layar dan baris Markdown. */
export function teksKolom(k: Kolom, baris: number, lang: Lang): string {
  return terjemah(lang, "dict_row", { kolom: k.nama, jenis: labelJenis(k.jenis, lang), terisi: formatAngka(k.terisi, lang), baris: formatAngka(baris, lang), unik: formatAngka(k.unik, lang) });
}

export function ringkasKamus(kamus: KamusTabel[]): { tabel: number; kolom: number; baris: number } {
  return {
    tabel: kamus.length,
    kolom: kamus.reduce((n, k) => n + k.kolom.length, 0),
    baris: kamus.reduce((n, k) => n + k.baris, 0),
  };
}

export function teksRingkasan(kamus: KamusTabel[], lang: Lang): string {
  const r = ringkasKamus(kamus);
  return terjemah(lang, "dict_summary", { tabel: r.tabel, kolom: formatAngka(r.kolom, lang), baris: formatAngka(r.baris, lang) });
}

/** Ringkasan satu tabel untuk aria-live: nama tabel, jumlah baris/kolom, lalu satu kalimat per kolom. */
export function teksKamus(k: KamusTabel, lang: Lang): string {
  const kepala = `${labelTabel(k.kunci, lang)}: ${terjemah(lang, "dict_rows", { n: formatAngka(k.baris, lang), k: k.kolom.length })}`;
  return [kepala, ...k.kolom.map((kol) => teksKolom(kol, k.baris, lang))].join(". ") + ".";
}

function sel(teks: string): string {
  return teks.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

/** Seluruh kamus sebagai Markdown: satu bagian per tabel dengan tabel kolomnya. */
export function kamusMarkdown(kamus: KamusTabel[], lang: Lang): string {
  const baris = [`# ${terjemah(lang, "dict_title")} · ${terjemah(lang, "app_name")}`, "", `${terjemah(lang, "dict_note")} ${teksRingkasan(kamus, lang)}`, ""];
  const kepala = ["dict_col_name", "dict_col_type", "dict_col_filled", "dict_col_unique", "dict_col_range", "dict_col_examples"] as const;
  for (const k of kamus) {
    baris.push(`## ${labelTabel(k.kunci, lang)} (\`${k.kunci}\`)`, "", terjemah(lang, "dict_rows", { n: formatAngka(k.baris, lang), k: k.kolom.length }), "");
    baris.push(`| ${kepala.map((h) => terjemah(lang, h)).join(" | ")} |`, "|---|---|---:|---:|---|---|");
    for (const kol of k.kolom) {
      const isi = kol.kosong ? `${formatAngka(kol.terisi, lang)} (${Math.round((100 * kol.terisi) / k.baris)}%)` : formatAngka(kol.terisi, lang);
      baris.push(`| \`${sel(kol.nama)}\` | ${labelJenis(kol.jenis, lang)} | ${isi} | ${formatAngka(kol.unik, lang)} | ${sel(teksRentang(kol, lang))} | ${sel(kol.contoh.join(" · "))} |`);
    }
    baris.push("");
  }
  return baris.join("\n").trimEnd() + "\n";
}

/** Satu baris CSV per kolom, dengan nama tabel di depan; judul kolom CSV netral bahasa. */
export function kamusCsv(kamus: KamusTabel[], lang: Lang): string {
  const baris = kamus.flatMap((k) =>
    k.kolom.map((kol) => ({
      tabel: k.kunci,
      kolom: kol.nama,
      jenis: kol.jenis,
      baris: k.baris,
      terisi: kol.terisi,
      kosong: kol.kosong,
      unik: kol.unik,
      min: kol.minimum == null ? "" : typeof kol.minimum === "number" ? kol.minimum : kol.minimum,
      maks: kol.maksimum == null ? "" : typeof kol.maksimum === "number" ? kol.maksimum : kol.maksimum,
      contoh: kol.contoh.join(" · "),
      keterangan: teksKolom(kol, k.baris, lang),
    })),
  );
  return keCsv(baris, ["tabel", "kolom", "jenis", "baris", "terisi", "kosong", "unik", "min", "maks", "contoh", "keterangan"]);
}
