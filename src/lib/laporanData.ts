/**
 * Pemeriksaan kualitas dan laporan untuk tabel di panel Data & budget: anggaran Indonesia, perbandingan kawasan,
 * dan alutsista. Fungsi murni tanpa React supaya bisa diuji dengan vitest; label pemeriksaan berupa kunci kamus
 * supaya UI bisa menerjemahkannya.
 */

import type { KunciKamus } from "./i18n";
import type { BarisAnggaran } from "./tabelData";

export interface Pemeriksaan {
  /** Kunci kamus untuk label pemeriksaan. */
  kunci: KunciKamus;
  nilai: number;
  /** true kalau nilainya patut dicek sebelum angka dikutip. */
  perhatian: boolean;
}

export const KEYAKINAN = ["tinggi", "sedang", "rendah"];

export interface BarisAnggaranLengkap extends BarisAnggaran {
  persen_pdb?: number | null;
  sumber?: string;
}

const kosong = (s: unknown): boolean => s == null || String(s).trim() === "";
const bukanAngka = (n: unknown): boolean => n == null || !Number.isFinite(Number(n));

function hitung<T>(data: T[], uji: (d: T) => boolean): number {
  return data.filter(uji).length;
}

/** Kualitas tabel anggaran Indonesia: tahun ganda/bolong, pagu dan % PDB di luar akal, label keyakinan asing, sumber kosong. */
export function cekKualitasAnggaran(data: BarisAnggaranLengkap[]): Pemeriksaan[] {
  const tahun = data.map((d) => d.tahun).filter((t) => Number.isFinite(t));
  const unik = new Set(tahun);
  const bolong = unik.size ? Math.max(...unik) - Math.min(...unik) + 1 - unik.size : 0;
  const n = {
    ganda: tahun.length - unik.size,
    bolong,
    pagu: hitung(data, (d) => bukanAngka(d.rp_triliun) || d.rp_triliun <= 0),
    pdb: hitung(data, (d) => bukanAngka(d.persen_pdb) || Number(d.persen_pdb) <= 0 || Number(d.persen_pdb) > 10),
    keyakinan: hitung(data, (d) => !KEYAKINAN.includes((d.keyakinan ?? "").trim().toLowerCase())),
    sumber: hitung(data, (d) => kosong(d.sumber)),
  };
  return [
    { kunci: "data_q_budget_rows", nilai: data.length, perhatian: data.length === 0 },
    { kunci: "data_q_year_dup", nilai: n.ganda, perhatian: n.ganda > 0 },
    { kunci: "data_q_year_gap", nilai: n.bolong, perhatian: n.bolong > 0 },
    { kunci: "data_q_budget_nonpos", nilai: n.pagu, perhatian: n.pagu > 0 },
    { kunci: "data_q_budget_gdp", nilai: n.pdb, perhatian: n.pdb > 0 },
    { kunci: "data_q_budget_confidence", nilai: n.keyakinan, perhatian: n.keyakinan > 0 },
    { kunci: "data_q_budget_source", nilai: n.sumber, perhatian: n.sumber > 0 },
  ];
}
