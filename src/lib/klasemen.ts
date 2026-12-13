/**
 * Klasemen lapisan (panel data, tombol D): fitur satu lapisan statis dikelompokkan menurut satu properti (provinsi,
 * matra, negara operator), dihitung atau dijumlahkan bobotnya, lalu diurutkan dengan peringkat kompetisi dan pangsa
 * terhadap total lapisan. Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

import { formatAngka, terjemah, type KunciKamus, type Lang } from "./i18n";
import type { LayerId } from "./layers";
import { keCsv } from "./tabelData";

export interface FiturKlasemen {
  properties?: Record<string, unknown> | null;
}

export interface KoleksiKlasemen {
  features?: FiturKlasemen[];
}

/** Satu pilihan klasemen: lapisan, berkas GeoJSON-nya, properti pengelompok, dan bobot (kalau bukan hitung fitur). */
export interface SumberKlasemen {
  kunci: string;
  lapisan: LayerId;
  berkas: string;
  properti: string;
  /** Properti angka yang dijumlahkan per kelompok; tanpa ini setiap fitur dihitung satu. */
  bobot?: string;
  label: KunciKamus;
}

export const SUMBER_KLASEMEN: SumberKlasemen[] = [
  { kunci: "tni-provinsi", lapisan: "tni", berkas: "markas_tni.geojson", properti: "provinsi", label: "rank_src_tni_prov" },
  { kunci: "tni-matra", lapisan: "tni", berkas: "markas_tni.geojson", properti: "matra", label: "rank_src_tni_matra" },
  { kunci: "asing-operator", lapisan: "asing", berkas: "pangkalan_asing.geojson", properti: "operator_utama", label: "rank_src_asing" },
  { kunci: "bandara-negara", lapisan: "bandara", berkas: "bandara.geojson", properti: "negara", label: "rank_src_bandara" },
  { kunci: "pelabuhan-negara", lapisan: "pelabuhan", berkas: "pelabuhan.geojson", properti: "negara", label: "rank_src_pelabuhan" },
  { kunci: "kapalselam-negara", lapisan: "kapalselam", berkas: "kapal_selam.geojson", properti: "negara", bobot: "jumlah", label: "rank_src_kapalselam" },
];
export const SUMBER_BAWAAN = SUMBER_KLASEMEN[0];
export const PILIHAN_N = [5, 10, 15];
export const N_BAWAAN = 10;

export interface Kelompok {
  nilai: number;
  fitur: number;
}

export interface BarisKlasemen extends Kelompok {
  /** Peringkat kompetisi: nilai sama berbagi posisi, posisi berikutnya dilompati (1, 1, 3). */
  peringkat: number;
  nama: string;
  /** Pangsa (%) dari total lapisan; null kalau totalnya nol. */
  pangsa: number | null;
}

export interface SisaKlasemen extends Kelompok {
  kelompok: number;
  pangsa: number | null;
}

export interface HasilKlasemen {
  sumber: SumberKlasemen;
  n: number;
  baris: BarisKlasemen[];
  /** Kelompok di luar N teratas, dilipat jadi satu; null kalau semuanya tampil. */
  sisa: SisaKlasemen | null;
  total: number;
  jumlahKelompok: number;
  /** Fitur tanpa properti pengelompok, tidak ikut dihitung. */
  kosong: number;
}

/** Nilai dan jumlah fitur per kelompok; fitur yang propertinya kosong dihitung di `kosong`. Bobot bukan angka = 0. */
export function hitungKelompok(k: KoleksiKlasemen, properti: string, bobot?: string): { kelompok: Map<string, Kelompok>; kosong: number } {
  const kelompok = new Map<string, Kelompok>();
  let kosong = 0;
  for (const f of k.features ?? []) {
    const p = f?.properties ?? {};
    const nama = String(p[properti] ?? "").trim();
    if (!nama) {
      kosong += 1;
      continue;
    }
    const v = bobot ? Number(p[bobot]) : 1;
    const g = kelompok.get(nama) ?? { nilai: 0, fitur: 0 };
    g.fitur += 1;
    g.nilai += Number.isFinite(v) ? v : 0;
    kelompok.set(nama, g);
  }
  return { kelompok, kosong };
}

/** Peringkat kompetisi untuk nilai yang sudah urut menurun: [9, 9, 9, 3] -> [1, 1, 1, 4]. */
export function peringkatKompetisi(nilai: number[]): number[] {
  const hasil: number[] = [];
  nilai.forEach((v, i) => hasil.push(i > 0 && v === nilai[i - 1] ? hasil[i - 1] : i + 1));
  return hasil;
}

/** Klasemen lengkap: N kelompok teratas (nilai sama diurutkan menurut nama), sisanya dilipat, pangsa dari total lapisan. */
export function susunKlasemen(k: KoleksiKlasemen, sumber: SumberKlasemen, n = N_BAWAAN): HasilKlasemen {
  const { kelompok, kosong } = hitungKelompok(k, sumber.properti, sumber.bobot);
  const semua = [...kelompok.entries()]
    .map(([nama, g]) => ({ nama, ...g }))
    .sort((a, b) => b.nilai - a.nilai || a.nama.localeCompare(b.nama));
  const total = semua.reduce((s, g) => s + g.nilai, 0);
  const pangsa = (v: number) => (total > 0 ? (v / total) * 100 : null);
  const peringkat = peringkatKompetisi(semua.map((g) => g.nilai));
  const atas = semua.slice(0, Math.max(1, Math.trunc(n)));
  const baris = atas.map((g, i) => ({ peringkat: peringkat[i], nama: g.nama, nilai: g.nilai, fitur: g.fitur, pangsa: pangsa(g.nilai) }));
  const sisaDaftar = semua.slice(atas.length);
  let sisa: SisaKlasemen | null = null;
  if (sisaDaftar.length) {
    const nilai = sisaDaftar.reduce((s, g) => s + g.nilai, 0);
    sisa = { kelompok: sisaDaftar.length, nilai, fitur: sisaDaftar.reduce((s, g) => s + g.fitur, 0), pangsa: pangsa(nilai) };
  }
  return { sumber, n: atas.length, baris, sisa, total, jumlahKelompok: semua.length, kosong };
}

/** Nama pilihan klasemen sesuai bahasa. */
export function labelSumber(s: SumberKlasemen, lang: Lang): string {
  return terjemah(lang, s.label);
}

/** "40,2%" (ID) · "40.2%" (EN) · "—" kalau tidak terdefinisi. */
export function teksPangsa(pangsa: number | null, lang: Lang): string {
  if (pangsa == null || !Number.isFinite(pangsa)) return "—";
  return `${formatAngka(pangsa, lang, 1)}%`;
}

/** Satu kalimat ringkasan untuk pembaca layar dan ekspor. */
export function teksKlasemen(h: HasilKlasemen, lang: Lang): string {
  if (!h.baris.length) return terjemah(lang, "rank_empty");
  const utama = h.baris[0];
  return terjemah(lang, "rank_summary", {
    sumber: labelSumber(h.sumber, lang),
    pertama: utama.nama,
    nilai: formatAngka(utama.nilai, lang),
    pangsa: teksPangsa(utama.pangsa, lang),
    n: h.baris.length,
    kelompok: h.jumlahKelompok,
  });
}

/** CSV dengan angka mentah: baris klasemen lalu baris sisa (tanpa peringkat), nama berkas menyebut sumber dan N. */
export function csvKlasemen(h: HasilKlasemen, lang: Lang): { nama: string; isi: string } {
  const bulat2 = (v: number | null) => (v == null ? null : Math.round(v * 100) / 100);
  const baris = h.baris.map((r) => ({ peringkat: r.peringkat as number | null, kelompok: r.nama, nilai: r.nilai, fitur: r.fitur, pangsa_persen: bulat2(r.pangsa) }));
  if (h.sisa) {
    baris.push({ peringkat: null, kelompok: terjemah(lang, "rank_others", { n: h.sisa.kelompok }), nilai: h.sisa.nilai, fitur: h.sisa.fitur, pangsa_persen: bulat2(h.sisa.pangsa) });
  }
  return { nama: `klasemen_${h.sumber.kunci}_${h.n}.csv`, isi: keCsv(baris, ["peringkat", "kelompok", "nilai", "fitur", "pangsa_persen"]) };
}
