/**
 * Pemeriksaan kualitas dan laporan untuk tabel di panel Data & budget: anggaran Indonesia, perbandingan kawasan,
 * dan alutsista. Fungsi murni tanpa React supaya bisa diuji dengan vitest; label pemeriksaan berupa kunci kamus
 * supaya UI bisa menerjemahkannya.
 */

import type { KunciKamus } from "./i18n";
import type { BarisAlutsista, BarisAnggaran, BarisKawasan } from "./tabelData";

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


export interface BarisKawasanLengkap extends BarisKawasan {
  keyakinan?: string;
  sumber?: string;
}

/** Kualitas tabel kawasan: negara ganda, belanja/% PDB di luar akal, personel kosong, Indonesia hilang, sumber kosong. */
export function cekKualitasKawasan(data: BarisKawasanLengkap[]): Pemeriksaan[] {
  const nama = data.map((d) => (d.negara ?? "").trim().toLowerCase());
  const n = {
    ganda: nama.length - new Set(nama).size,
    usd: hitung(data, (d) => bukanAngka(d.usd_miliar) || d.usd_miliar <= 0),
    pdb: hitung(data, (d) => bukanAngka(d.persen_pdb) || d.persen_pdb <= 0 || d.persen_pdb > 10),
    personel: hitung(data, (d) => bukanAngka(d.personel_ribu) || Number(d.personel_ribu) <= 0),
    indonesia: nama.includes("indonesia") ? 0 : 1,
    keyakinan: hitung(data, (d) => !KEYAKINAN.includes((d.keyakinan ?? "").trim().toLowerCase())),
    sumber: hitung(data, (d) => kosong(d.sumber)),
  };
  return [
    { kunci: "data_q_region_rows", nilai: data.length, perhatian: data.length === 0 },
    { kunci: "data_q_country_dup", nilai: n.ganda, perhatian: n.ganda > 0 },
    { kunci: "data_q_usd_nonpos", nilai: n.usd, perhatian: n.usd > 0 },
    { kunci: "data_q_region_gdp", nilai: n.pdb, perhatian: n.pdb > 0 },
    { kunci: "data_q_personnel_empty", nilai: n.personel, perhatian: n.personel > 0 },
    { kunci: "data_q_indonesia_missing", nilai: n.indonesia, perhatian: n.indonesia > 0 },
    { kunci: "data_q_region_confidence", nilai: n.keyakinan, perhatian: n.keyakinan > 0 },
    { kunci: "data_q_region_source", nilai: n.sumber, perhatian: n.sumber > 0 },
  ];
}


export const MATRA = ["AD", "AL", "AU"];
/** Awalan status alutsista yang dikenal: aktif, dipesan, dibangun, direncanakan. */
export const AWALAN_STATUS = ["aktif", "dipesan", "dibangun", "direncanakan"];

export interface BarisAlutsistaLengkap extends BarisAlutsista {
  sumber?: string;
}

/** Kualitas tabel alutsista: nama ganda dalam satu matra, jumlah kosong, matra atau status di luar daftar, sumber kosong. */
export function cekKualitasAlutsista(data: BarisAlutsistaLengkap[]): Pemeriksaan[] {
  const kunciBaris = data.map((d) => `${(d.matra ?? "").trim().toUpperCase()}|${(d.nama ?? "").trim().toLowerCase()}`);
  const n = {
    ganda: kunciBaris.length - new Set(kunciBaris).size,
    jumlah: hitung(data, (d) => bukanAngka(d.jumlah) || Number(d.jumlah) < 0),
    matra: hitung(data, (d) => !MATRA.includes((d.matra ?? "").trim().toUpperCase())),
    status: hitung(data, (d) => !AWALAN_STATUS.some((a) => (d.status ?? "").trim().toLowerCase().startsWith(a))),
    sumber: hitung(data, (d) => kosong(d.sumber)),
  };
  return [
    { kunci: "data_q_equipment_rows", nilai: data.length, perhatian: data.length === 0 },
    { kunci: "data_q_equipment_dup", nilai: n.ganda, perhatian: n.ganda > 0 },
    { kunci: "data_q_qty_empty", nilai: n.jumlah, perhatian: n.jumlah > 0 },
    { kunci: "data_q_branch_unknown", nilai: n.matra, perhatian: n.matra > 0 },
    { kunci: "data_q_status_unknown", nilai: n.status, perhatian: n.status > 0 },
    { kunci: "data_q_equipment_source", nilai: n.sumber, perhatian: n.sumber > 0 },
  ];
}


export interface TabelData {
  anggaran_indonesia: BarisAnggaranLengkap[];
  anggaran_kawasan: BarisKawasanLengkap[];
  alutsista: BarisAlutsistaLengkap[];
}

/** Semua pemeriksaan ketiga tabel dalam satu daftar. */
export function cekKualitasSemua(t: TabelData): Pemeriksaan[] {
  return [...cekKualitasAnggaran(t.anggaran_indonesia), ...cekKualitasKawasan(t.anggaran_kawasan), ...cekKualitasAlutsista(t.alutsista)];
}

/** Jumlah pemeriksaan dan berapa yang perlu perhatian. */
export function ringkasKualitas(semua: Pemeriksaan[]): { total: number; perhatian: number } {
  return { total: semua.length, perhatian: semua.filter((p) => p.perhatian).length };
}
