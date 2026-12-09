/**
 * Apa yang berubah sejak situs dibangun: data live di cabang `data` (snapshot kapal AIS, katalog satelit,
 * SIPRI) dibandingkan dengan salinan yang ikut terpasang di situs (`/data/*.json`).
 *
 * Panel kesegaran hanya menjawab "seberapa tua data ini"; modul ini menjawab "berapa banyak yang berubah":
 * kapal yang bertambah sejak snapshot bawaan, satelit yang masuk katalog, TIV SIPRI yang direvisi. Semua
 * fungsi murni supaya bisa dites; pengambilan data lewat `ambilPerubahan` bisa diganti di tes.
 */

import { formatAngka, terjemah, type Lang } from "./i18n";
import { formatTanggal } from "./waktu";
import { waktuSah } from "./kesegaran";
import { URL_SNAPSHOT_RAW } from "./live/kapal";
import { URL_KATALOG_RAW } from "./live/satelit";
import { URL_SIPRI_RAW } from "./analisis";

export type SumberPerubahan = "ships" | "satellites" | "sipri";
export type Arah = "naik" | "turun" | "sama" | "kosong";

/** Satu angka ukuran per sumber beserta cap waktunya. */
export interface Hitungan {
  nilai: number | null;
  waktu: string | null;
}

export interface BarisPerubahan {
  sumber: SumberPerubahan;
  /** kunci kamus nama sumber, mis. "change_src_ships" */
  kunci: `change_src_${SumberPerubahan}`;
  lama: Hitungan;
  baru: Hitungan;
  delta: number | null;
  arah: Arah;
}

export const SUMBER_PERUBAHAN: SumberPerubahan[] = ["ships", "satellites", "sipri"];

function angka(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function panjang(v: unknown): number | null {
  return Array.isArray(v) ? v.length : null;
}

function cap(v: unknown): string | null {
  return typeof v === "string" && waktuSah(v) ? v : null;
}

/**
 * Ukuran satu berkas data: jumlah kapal di snapshot, jumlah satelit di katalog, atau total TIV SIPRI
 * (juta USD). Daftar isinya dihitung langsung; kolom `jumlah` hanya cadangan kalau daftarnya tidak ada.
 */
export function hitungSumber(sumber: SumberPerubahan, isi: unknown): Hitungan {
  const o = isi && typeof isi === "object" ? (isi as Record<string, unknown>) : null;
  if (!o) return { nilai: null, waktu: null };
  if (sumber === "ships") return { nilai: panjang(o.kapal) ?? angka(o.jumlah), waktu: cap(o.diambil) };
  if (sumber === "satellites") return { nilai: panjang(o.satelit) ?? angka(o.jumlah), waktu: cap(o.dibangun) };
  return { nilai: angka(o.total_tiv_juta), waktu: cap(o.diambil) };
}

/** Arah perubahan; `kosong` kalau salah satu sisi tidak punya angka. */
export function arahPerubahan(lama: number | null, baru: number | null): Arah {
  if (lama == null || baru == null) return "kosong";
  if (baru > lama) return "naik";
  if (baru < lama) return "turun";
  return "sama";
}

export function bandingkanSumber(sumber: SumberPerubahan, lama: Hitungan, baru: Hitungan): BarisPerubahan {
  const arah = arahPerubahan(lama.nilai, baru.nilai);
  const delta = arah === "kosong" ? null : (baru.nilai as number) - (lama.nilai as number);
  return { sumber, kunci: `change_src_${sumber}`, lama, baru, delta, arah };
}

/** Berapa sumber yang angkanya berbeda dari versi bawaan (yang tak terbaca ikut dihitung perlu dicek). */
export function ringkasPerubahan(baris: BarisPerubahan[]): { total: number; berubah: number } {
  return { total: baris.length, berubah: baris.filter((b) => b.arah !== "sama").length };
}

/** "+212" / "-3" / "0" dengan pemisah ribuan sesuai bahasa; "?" kalau tidak ada angka. */
export function teksDelta(delta: number | null, lang: Lang): string {
  if (delta == null) return "?";
  const tanda = delta > 0 ? "+" : delta < 0 ? "−" : "";
  return tanda + formatAngka(Math.abs(delta), lang);
}

function teksNilai(h: Hitungan, lang: Lang): string {
  return h.nilai == null ? "?" : formatAngka(h.nilai, lang);
}

function teksTanggal(h: Hitungan, lang: Lang): string {
  const d = waktuSah(h.waktu);
  return d ? formatTanggal(d, lang) : "?";
}

/** Satu kalimat per sumber: "Kapal AIS: 0 → 212 (+212), versi bawaan 12 Nov 2026, live 9 Des 2026". */
export function teksPerubahan(b: BarisPerubahan, lang: Lang): string {
  return terjemah(lang, "change_row", {
    nama: terjemah(lang, b.kunci),
    lama: teksNilai(b.lama, lang),
    baru: teksNilai(b.baru, lang),
    delta: teksDelta(b.delta, lang),
    tgl_lama: teksTanggal(b.lama, lang),
    tgl_baru: teksTanggal(b.baru, lang),
  });
}

/** Pasangan URL per sumber: salinan bawaan situs lalu versi live di cabang `data`. */
export const URL_PERUBAHAN: Record<SumberPerubahan, { bawaan: string; live: string }> = {
  ships: { bawaan: "/data/kapal.json", live: URL_SNAPSHOT_RAW },
  satellites: { bawaan: "/data/satelit.json", live: URL_KATALOG_RAW },
  sipri: { bawaan: "/data/sipri.json", live: URL_SIPRI_RAW },
};

export type Pengambil = (url: string) => Promise<unknown>;

const ambilJson: Pengambil = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
};

async function ambilAman(ambil: Pengambil, url: string): Promise<unknown> {
  try {
    return await ambil(url);
  } catch {
    return null;
  }
}

/**
 * Ambil ketiga pasangan berkas dan bandingkan. Berkas yang gagal diambil (offline, cabang data belum ada)
 * menjadi hitungan kosong, bukan error, supaya panel data tetap tampil.
 */
export async function ambilPerubahan(ambil: Pengambil = ambilJson): Promise<BarisPerubahan[]> {
  return Promise.all(
    SUMBER_PERUBAHAN.map(async (s) => {
      const [bawaan, live] = await Promise.all([ambilAman(ambil, URL_PERUBAHAN[s].bawaan), ambilAman(ambil, URL_PERUBAHAN[s].live)]);
      return bandingkanSumber(s, hitungSumber(s, bawaan), hitungSumber(s, live));
    }),
  );
}

/** Tabel perbandingan sebagai CSV (header ikut bahasa), untuk diunduh dari panel data. */
export function perubahanCsv(baris: BarisPerubahan[], lang: Lang): string {
  const kolom = ["source", "old", "new", "delta", "old_date", "new_date"] as const;
  const header = kolom.map((k) => terjemah(lang, `change_col_${k}`));
  const isi = baris.map((b) => [
    terjemah(lang, b.kunci),
    b.lama.nilai ?? "",
    b.baru.nilai ?? "",
    b.delta ?? "",
    b.lama.waktu ?? "",
    b.baru.waktu ?? "",
  ]);
  return keCsv([header, ...isi]);
}

function keCsv(baris: (string | number)[][]): string {
  const sel = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return baris.map((b) => b.map(sel).join(",")).join("\n") + "\n";
}

export const NAMA_BERKAS_PERUBAHAN = "perubahan_data.csv";
