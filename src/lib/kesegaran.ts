/**
 * Kesegaran data: seberapa baru tiap sumber data yang sedang dipakai konsol.
 *
 * Snapshot kapal, katalog satelit, dan SIPRI diperbarui GitHub Actions ke cabang `data`. Kalau workflow
 * macet, peta tetap jalan dengan data lama tanpa tanda apa pun. Modul ini membaca cap waktu tiap sumber
 * dan memberi status menurut jadwal pembaruannya, supaya data basi kelihatan di panel Data.
 */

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
