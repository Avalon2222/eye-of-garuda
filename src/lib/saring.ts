/**
 * Penyaring lapisan (panel data, tombol D): titik satu lapisan statis disaring menurut syarat per properti. Jenis
 * properti ditebak dari isinya: angka disaring dengan rentang, kategori dengan daftar nilai, teks dengan potongan kata.
 * Semua syarat berlaku sekaligus. Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

import { normalkan } from "./glosarium";
import { formatAngka, terjemah, type KunciKamus, type Lang } from "./i18n";
import type { LayerId } from "./layers";
import { keCsv } from "./tabelData";

export interface FiturSaring {
  properties?: Record<string, unknown> | null;
}

export interface KoleksiSaring {
  features?: FiturSaring[];
}

/** Satu lapisan yang bisa disaring: berkas GeoJSON-nya dan properti yang ditampilkan di tabel hasil. */
export interface SumberSaring {
  kunci: string;
  lapisan: LayerId;
  berkas: string;
  label: KunciKamus;
  tampil: string[];
}

export const SUMBER_SARING: SumberSaring[] = [
  { kunci: "tni", lapisan: "tni", berkas: "markas_tni.geojson", label: "filter_src_tni", tampil: ["nama", "matra", "jenis", "provinsi"] },
  { kunci: "asing", lapisan: "asing", berkas: "pangkalan_asing.geojson", label: "filter_src_asing", tampil: ["nama", "operator_utama", "tuan_rumah", "jenis"] },
  { kunci: "bandara", lapisan: "bandara", berkas: "bandara.geojson", label: "filter_src_bandara", tampil: ["nama", "negara", "kelas", "militer"] },
  { kunci: "pelabuhan", lapisan: "pelabuhan", berkas: "pelabuhan.geojson", label: "filter_src_pelabuhan", tampil: ["nama", "negara"] },
  { kunci: "kapalselam", lapisan: "kapalselam", berkas: "kapal_selam.geojson", label: "filter_src_kapalselam", tampil: ["nama", "negara", "jumlah", "status"] },
];
export const SUMBER_BAWAAN = SUMBER_SARING[0];

export type JenisProperti = "angka" | "kategori" | "teks";
/** Properti teks dengan nilai berbeda sebanyak ini atau kurang disaring lewat daftar pilihan, selebihnya lewat potongan kata. */
export const MAKS_PILIHAN = 30;
export const MIN_ANGKA = 0.8;
export const MAKS_TAMPIL = 50;
/** Properti yang tidak layak disaring: pengenal, tautan, keterangan panjang, dan metadata presisi. */
const LEWATI = /^(id|url|sumber|keterangan|presisi)$/;

export type Syarat =
  | { properti: string; jenis: "angka"; bawah: number; atas: number }
  | { properti: string; jenis: "kategori"; nilai: string[] }
  | { properti: string; jenis: "teks"; potongan: string };

/** Nilai properti sebagai teks yang dirapikan; null, undefined, dan NaN menjadi "". */
export function teksNilai(v: unknown): string {
  if (v == null || (typeof v === "number" && !Number.isFinite(v))) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v).trim();
}

/** Nilai properti sebagai angka; teks berangka ikut terbaca, boolean dan teks lain menjadi NaN. */
export function keAngka(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string" && v.trim() !== "") return Number(v);
  return NaN;
}

/** Jenis tiap properti yang bisa disaring, urut kemunculan; properti kosong dan yang ada di LEWATI dilewati. */
export function jenisProperti(k: KoleksiSaring): Record<string, JenisProperti> {
  const nilai = new Map<string, unknown[]>();
  for (const f of k.features ?? []) {
    for (const [p, v] of Object.entries(f?.properties ?? {})) {
      if (LEWATI.test(p) || teksNilai(v) === "") continue;
      const daftar = nilai.get(p) ?? [];
      daftar.push(v);
      nilai.set(p, daftar);
    }
  }
  const hasil: Record<string, JenisProperti> = {};
  for (const [p, daftar] of nilai) {
    if (daftar.every((v) => typeof v === "boolean")) {
      hasil[p] = "kategori";
      continue;
    }
    const angka = daftar.filter((v) => Number.isFinite(keAngka(v))).length;
    if (angka / daftar.length >= MIN_ANGKA) {
      hasil[p] = "angka";
      continue;
    }
    hasil[p] = new Set(daftar.map(teksNilai)).size <= MAKS_PILIHAN ? "kategori" : "teks";
  }
  return hasil;
}

/** [terkecil, terbesar] dari nilai yang terbaca sebagai angka; null kalau tidak ada. */
export function rentang(k: KoleksiSaring, properti: string): [number, number] | null {
  let bawah = Infinity;
  let atas = -Infinity;
  for (const f of k.features ?? []) {
    const v = keAngka(f?.properties?.[properti]);
    if (!Number.isFinite(v)) continue;
    bawah = Math.min(bawah, v);
    atas = Math.max(atas, v);
  }
  return bawah <= atas ? [bawah, atas] : null;
}

/** Nilai berbeda satu properti sebagai teks (tanpa kosong), urut abjad tanpa peka huruf besar dan aksen. */
export function pilihan(k: KoleksiSaring, properti: string): string[] {
  const unik = new Set<string>();
  for (const f of k.features ?? []) {
    const t = teksNilai(f?.properties?.[properti]);
    if (t) unik.add(t);
  }
  return [...unik].sort((a, b) => normalkan(a).localeCompare(normalkan(b)) || a.localeCompare(b));
}

/** Syarat yang benar-benar menyaring: rentang selalu, daftar nilai kalau tidak kosong, potongan teks kalau tidak kosong. */
export function syaratAktif(daftar: Syarat[]): Syarat[] {
  return daftar.filter((s) => (s.jenis === "angka" ? true : s.jenis === "kategori" ? s.nilai.length > 0 : s.potongan.trim() !== ""));
}

/** Satu titik lolos satu syarat? Nilai kosong atau tak terbaca tidak pernah lolos. */
export function cocok(f: FiturSaring, s: Syarat): boolean {
  const v = f?.properties?.[s.properti];
  if (s.jenis === "angka") {
    const a = keAngka(v);
    return Number.isFinite(a) && a >= s.bawah && a <= s.atas;
  }
  const t = teksNilai(v);
  if (!t) return false;
  if (s.jenis === "kategori") return s.nilai.includes(t);
  return normalkan(t).includes(normalkan(s.potongan));
}

/** Titik yang lolos semua syarat aktif (DAN), urutan asli dipertahankan. */
export function terapkan(k: KoleksiSaring, daftar: Syarat[]): FiturSaring[] {
  const aktif = syaratAktif(daftar);
  return (k.features ?? []).filter((f) => aktif.every((s) => cocok(f, s)));
}

/** Kalimat pendek satu syarat sesuai bahasa: "jumlah antara 2 dan 6" · "matra = AL" · "nama mengandung “lanud”". */
export function keterangan(s: Syarat, lang: Lang): string {
  if (s.jenis === "angka") {
    if (s.bawah === s.atas) return terjemah(lang, "filter_desc_eq", { p: s.properti, v: formatAngka(s.bawah, lang, Number.isInteger(s.bawah) ? 0 : 2) });
    return terjemah(lang, "filter_desc_range", { p: s.properti, a: formatAngka(s.bawah, lang, Number.isInteger(s.bawah) ? 0 : 2), b: formatAngka(s.atas, lang, Number.isInteger(s.atas) ? 0 : 2) });
  }
  if (s.jenis === "kategori") {
    if (s.nilai.length === 1) return terjemah(lang, "filter_desc_eq", { p: s.properti, v: s.nilai[0] });
    return terjemah(lang, "filter_desc_in", { p: s.properti, v: s.nilai.join(", ") });
  }
  return terjemah(lang, "filter_desc_text", { p: s.properti, v: s.potongan.trim() });
}

/** Satu kalimat ringkasan: belum ada syarat · N dari total lolos · tidak ada yang lolos. */
export function teksRingkasan(total: number, lolos: number, daftar: Syarat[], lang: Lang): string {
  const aktif = syaratAktif(daftar);
  if (!aktif.length) return terjemah(lang, "filter_none", { n: formatAngka(total, lang) });
  const rincian = aktif.map((s) => keterangan(s, lang)).join("; ");
  if (lolos === 0) return terjemah(lang, "filter_zero", { n: aktif.length, rincian });
  const pangsa = total > 0 ? `${formatAngka((lolos / total) * 100, lang, 1)}%` : "—";
  return terjemah(lang, "filter_summary", { lolos: formatAngka(lolos, lang), total: formatAngka(total, lang), pangsa, n: aktif.length, rincian });
}

/** Semua nama properti menurut urutan kemunculan di seluruh titik (pengenal dan tautan ikut, supaya CSV-nya lengkap). */
export function kolomSaring(fitur: FiturSaring[]): string[] {
  const kolom: string[] = [];
  for (const f of fitur) for (const p of Object.keys(f?.properties ?? {})) if (!kolom.includes(p)) kolom.push(p);
  return kolom;
}

/** CSV hasil saringan dengan semua properti sebagai teks; nama berkas menyebut lapisan dan jumlah syarat aktif. */
export function csvSaring(hasil: FiturSaring[], sumber: SumberSaring, daftar: Syarat[]): { nama: string; isi: string } {
  const kolom = kolomSaring(hasil);
  const baris = hasil.map((f) => Object.fromEntries(kolom.map((p) => [p, teksNilai(f?.properties?.[p])])) as Record<string, string>);
  const n = syaratAktif(daftar).length;
  return { nama: `saring_${sumber.kunci}_${n ? `${n}syarat` : "semua"}.csv`, isi: keCsv(baris, kolom) };
}
