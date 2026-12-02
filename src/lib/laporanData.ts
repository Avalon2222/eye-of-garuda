/**
 * Pemeriksaan kualitas dan laporan untuk tabel di panel Data & budget: anggaran Indonesia, perbandingan kawasan,
 * dan alutsista. Fungsi murni tanpa React supaya bisa diuji dengan vitest; label pemeriksaan berupa kunci kamus
 * supaya UI bisa menerjemahkannya.
 */

import { formatAngka, terjemah, type KunciKamus, type Lang } from "./i18n";
import { URL_SITUS } from "./situs";
import { cagrAnggaran, lonjakanTerbesar, peringkatKawasan, ringkasMatra, type BarisAlutsista, type BarisAnggaran, type BarisKawasan } from "./tabelData";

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


function persenBertanda(n: number, lang: Lang): string {
  return `${n > 0 ? "+" : ""}${formatAngka(n, lang, 1)}%`;
}

function tanggalIso(tanggal: Date): string {
  return tanggal.toISOString().slice(0, 10);
}

/** Baris anggaran terbaru yang bukan usulan (keyakinan "rendah"); kalau semuanya usulan, tahun terakhir. */
export function anggaranTerkini(data: BarisAnggaranLengkap[]): BarisAnggaranLengkap | null {
  const urut = data.filter((d) => Number.isFinite(d.tahun) && Number.isFinite(d.rp_triliun)).sort((a, b) => b.tahun - a.tahun);
  return urut.find((d) => (d.keyakinan ?? "").toLowerCase() !== "rendah") ?? urut[0] ?? null;
}

/** Laporan Markdown dalam bahasa `lang`: anggaran per tahun, lonjakan dan CAGR, kawasan, alutsista per matra, hasil cek kualitas. */
export function laporanMarkdown(t: TabelData, lang: Lang, tanggal: Date = new Date()): string {
  const tr = (k: KunciKamus, ganti?: Record<string, string | number>) => terjemah(lang, k, ganti);
  const baris: string[] = [`# ${tr("report_title")}`, "", `${tr("report_generated")}: ${tanggalIso(tanggal)} · ${URL_SITUS}`, ""];

  baris.push(`## ${tr("data_budget_title")}`, "", `| ${tr("report_col_year")} | ${tr("report_col_budget")} | ${tr("report_col_gdp")} | ${tr("report_col_confidence")} |`, "|---|---|---|---|");
  for (const d of [...t.anggaran_indonesia].sort((a, b) => a.tahun - b.tahun)) {
    baris.push(`| ${d.tahun} | ${formatAngka(d.rp_triliun, lang, 1)} | ${formatAngka(d.persen_pdb, lang, 1)} | ${d.keyakinan ?? ""} |`);
  }
  const { naik, turun } = lonjakanTerbesar(t.anggaran_indonesia);
  const catatan: string[] = [];
  if (naik?.persen != null) catatan.push(tr("data_budget_jump", { tahun: naik.tahun, pct: persenBertanda(naik.persen, lang) }));
  if (turun?.persen != null) catatan.push(tr("data_budget_drop", { tahun: turun.tahun, pct: persenBertanda(turun.persen, lang) }));
  const cagr = cagrAnggaran(t.anggaran_indonesia);
  if (cagr) catatan.push(tr("data_budget_cagr", { pct: persenBertanda(cagr.persen, lang), dari: cagr.dari, sampai: cagr.sampai }));
  if (catatan.length) baris.push("", ...catatan.map((c) => `- ${c}`));

  baris.push("", `## ${tr("data_region_title")}`, "", tr("data_region_note"), "", `| ${tr("report_col_country")} | ${tr("report_col_usd")} | ${tr("report_col_gdp")} | ${tr("report_col_personnel")} |`, "|---|---|---|---|");
  for (const d of [...t.anggaran_kawasan].sort((a, b) => b.usd_miliar - a.usd_miliar)) {
    baris.push(`| ${d.negara} | ${formatAngka(d.usd_miliar, lang, 1)} | ${formatAngka(d.persen_pdb, lang, 1)} | ${formatAngka(d.personel_ribu, lang)} |`);
  }
  const peringkat = peringkatKawasan(t.anggaran_kawasan, "Indonesia");
  if (peringkat) baris.push("", tr("data_region_rank", peringkat));

  baris.push("", `## ${tr("data_equipment_title")}`, "");
  for (const r of ringkasMatra(t.alutsista)) {
    baris.push(`- **${r.matra}**: ${tr("data_branch_summary", { jenis: r.jenis, aktif: formatAngka(r.aktif, lang), pengadaan: formatAngka(r.pengadaan, lang) })}`);
  }
  baris.push("", `| ${tr("data_col_branch")} | ${tr("data_col_equipment")} | ${tr("data_col_qty")} | ${tr("data_col_status")} |`, "|---|---|---|---|");
  for (const a of t.alutsista) baris.push(`| ${a.matra} | ${a.nama} | ${a.jumlah ?? "–"} | ${a.status} |`);

  const semua = cekKualitasSemua(t);
  const { total, perhatian } = ringkasKualitas(semua);
  baris.push("", `## ${tr("data_q_title")}`, "");
  if (perhatian === 0) baris.push(tr("data_q_ok", { total }));
  else baris.push(tr("data_q_attention", { n: perhatian, total }), "", ...semua.filter((p) => p.perhatian).map((p) => `- ${tr(p.kunci)}: ${p.nilai}`));
  baris.push("", `_${tr("data_sources")}_`, "");
  return baris.join("\n");
}


/** Nama berkas laporan menurut bahasa dan tanggal, mis. laporan-data-eye-of-garuda-2026-12-02.md. */
export function namaBerkasLaporan(lang: Lang, tanggal: Date = new Date()): string {
  return `${lang === "id" ? "laporan-data-eye-of-garuda" : "eye-of-garuda-data-report"}-${tanggalIso(tanggal)}.md`;
}


/** Satu paragraf pendek (maks. `batas` karakter) tentang anggaran terkini dan posisi Indonesia di kawasan, siap diunggah. */
export function teksBagikan(t: TabelData, lang: Lang, batas = 280): string {
  const kini = anggaranTerkini(t.anggaran_indonesia);
  if (!kini) return `Eye of Garuda · ${URL_SITUS}`;
  const bagian = [terjemah(lang, "data_share_budget", { tahun: kini.tahun, rp: formatAngka(kini.rp_triliun, lang, 1), pdb: formatAngka(kini.persen_pdb, lang, 1) })];
  const cagr = cagrAnggaran(t.anggaran_indonesia);
  if (cagr) bagian.push(terjemah(lang, "data_share_growth", { pct: persenBertanda(cagr.persen, lang), dari: cagr.dari }));
  const peringkat = peringkatKawasan(t.anggaran_kawasan, "Indonesia");
  if (peringkat) bagian.push(terjemah(lang, "data_share_rank", peringkat));
  let teks = `Eye of Garuda · ${bagian.join(" ")} ${URL_SITUS} #pertahanan`;
  if (teks.length > batas) teks = `${teks.slice(0, batas - 1).trimEnd()}…`;
  return teks;
}
