/**
 * Kesegaran data: seberapa baru tiap sumber data yang sedang dipakai konsol.
 *
 * Snapshot kapal, katalog satelit, dan SIPRI diperbarui GitHub Actions ke cabang `data`. Kalau workflow
 * macet, peta tetap jalan dengan data lama tanpa tanda apa pun. Modul ini membaca cap waktu tiap sumber
 * dan memberi status menurut jadwal pembaruannya, supaya data basi kelihatan di panel Data.
 */

import { formatTanggal, formatUmur } from "./waktu";
import { terjemah, type Lang } from "./i18n";
import { keCsv } from "./tabelData";
import { URL_SNAPSHOT_RAW } from "./live/kapal";
import { URL_KATALOG_RAW } from "./live/satelit";
import { URL_SIPRI_RAW } from "./analisis";

export type Irama = "snapshot" | "harian" | "bulanan" | "statis";
export type StatusKesegaran = "segar" | "agak_lama" | "lama" | "statis" | "kosong";

const JAM = 3_600_000;
const HARI = 24 * JAM;

/** Batas umur [segar, agak lama] per irama pembaruan; lewat batas kedua berarti lama. */
export const BATAS_IRAMA: Record<Irama, [number, number] | null> = {
  snapshot: [3 * JAM, 12 * JAM],
  harian: [2 * HARI, 7 * HARI],
  bulanan: [35 * HARI, 90 * HARI],
  statis: null,
};

/**
 * Cap waktu ISO menjadi Date; teks rusak dan nilai pengganti "1970-01-01" (snapshot kapal kosong)
 * dianggap tidak ada.
 */
export function waktuSah(teks: string | null | undefined): Date | null {
  if (!teks) return null;
  const ms = Date.parse(teks);
  if (!Number.isFinite(ms) || ms <= 0) return null;
  return new Date(ms);
}

/** Status satu sumber menurut umurnya. Umur negatif (jam server sedikit maju) dihitung segar. */
export function statusKesegaran(umurMs: number | null, irama: Irama): StatusKesegaran {
  if (umurMs == null || !Number.isFinite(umurMs)) return "kosong";
  const batas = BATAS_IRAMA[irama];
  if (!batas) return "statis";
  if (umurMs <= batas[0]) return "segar";
  if (umurMs <= batas[1]) return "agak_lama";
  return "lama";
}

export interface SumberKesegaran {
  /** kunci kamus untuk nama sumber, mis. "fresh_src_ships" */
  kunci: "fresh_src_ships" | "fresh_src_satellites" | "fresh_src_sipri" | "fresh_src_layers";
  waktu: string | null;
  irama: Irama;
}

export interface BarisKesegaran extends SumberKesegaran {
  tanggal: Date | null;
  umurMs: number | null;
  status: StatusKesegaran;
}

const URUTAN_STATUS: StatusKesegaran[] = ["lama", "agak_lama", "kosong", "segar", "statis"];

/** Hitung umur + status tiap sumber; yang paling bermasalah di atas, urutan asli dipertahankan. */
export function hitungKesegaran(sumber: SumberKesegaran[], sekarang = Date.now()): BarisKesegaran[] {
  return sumber
    .map((s) => {
      const tanggal = waktuSah(s.waktu);
      const umurMs = tanggal ? sekarang - tanggal.getTime() : null;
      return { ...s, tanggal, umurMs, status: statusKesegaran(umurMs, s.irama) };
    })
    .map((b, i) => ({ b, i }))
    .sort((x, y) => URUTAN_STATUS.indexOf(x.b.status) - URUTAN_STATUS.indexOf(y.b.status) || x.i - y.i)
    .map(({ b }) => b);
}

/** Jumlah sumber yang perlu perhatian (lama, agak lama, atau tanpa cap waktu). */
export function ringkasKesegaran(baris: BarisKesegaran[]): { total: number; perhatian: number } {
  const perhatian = baris.filter((b) => b.status === "lama" || b.status === "agak_lama" || b.status === "kosong").length;
  return { total: baris.length, perhatian };
}

/** "4 Des 2026 · 16 jam lalu" atau "-" kalau tidak ada cap waktu. */
export function teksWaktu(b: BarisKesegaran, lang: Lang): string {
  if (!b.tanggal || b.umurMs == null) return "-";
  return `${formatTanggal(b.tanggal, lang)} · ${formatUmur(b.umurMs, lang)}`;
}

/** Satu kalimat untuk pembaca layar dan teks bagikan: "Ship snapshot: 4 Dec 2026 · 2 h ago (fresh)". */
export function teksKesegaran(b: BarisKesegaran, lang: Lang): string {
  return `${terjemah(lang, b.kunci)}: ${teksWaktu(b, lang)} (${terjemah(lang, `fresh_${b.status}`)})`;
}

/** Tabel kesegaran sebagai CSV (UTF-8 BOM, aman dari CSV injection lewat keCsv). */
export function kesegaranCsv(baris: BarisKesegaran[], lang: Lang): string {
  return keCsv(
    baris.map((b) => ({
      sumber: terjemah(lang, b.kunci),
      waktu: b.tanggal ? b.tanggal.toISOString() : "",
      umur_jam: b.umurMs == null ? null : Math.round((b.umurMs / JAM) * 10) / 10,
      jadwal: b.irama,
      status: b.status,
    })),
    ["sumber", "waktu", "umur_jam", "jadwal", "status"],
  );
}

type Pengambil = (url: string) => Promise<unknown>;

async function ambilAman(ambil: Pengambil, url: string): Promise<Record<string, unknown> | null> {
  try {
    const isi = await ambil(url);
    return isi && typeof isi === "object" ? (isi as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Ambil cap waktu dari versi cabang `data` dulu, lalu versi bawaan situs. */
async function capWaktu(ambil: Pengambil, url: string[], kolom: string): Promise<string | null> {
  for (const u of url) {
    const isi = await ambilAman(ambil, u);
    const nilai = isi?.[kolom];
    if (typeof nilai === "string" && waktuSah(nilai)) return nilai;
  }
  return null;
}

const ambilJson: Pengambil = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
};

/** Kumpulkan cap waktu keempat sumber data. ``ambil`` bisa diganti di tes. */
export async function ambilSumberKesegaran(ambil: Pengambil = ambilJson): Promise<SumberKesegaran[]> {
  const [kapal, satelit, sipri, lapisan] = await Promise.all([
    capWaktu(ambil, [URL_SNAPSHOT_RAW, "/data/kapal.json"], "diambil"),
    capWaktu(ambil, [URL_KATALOG_RAW, "/data/satelit.json"], "dibangun"),
    capWaktu(ambil, [URL_SIPRI_RAW, "/data/sipri.json"], "diambil"),
    capWaktu(ambil, ["/data/meta.json"], "dibangun"),
  ]);
  return [
    { kunci: "fresh_src_ships", waktu: kapal, irama: "snapshot" },
    { kunci: "fresh_src_satellites", waktu: satelit, irama: "harian" },
    { kunci: "fresh_src_sipri", waktu: sipri, irama: "bulanan" },
    { kunci: "fresh_src_layers", waktu: lapisan, irama: "statis" },
  ];
}
