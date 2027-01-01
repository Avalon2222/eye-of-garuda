/**
 * Kapal dari AIS lewat Open Waters AIS (openwaters.io), jaringan stasiun penerima milik relawan.
 * Browser mengambilnya langsung (API publik, CORS terbuka, tanpa kunci), jadi tidak lewat server situs ini.
 * Yang dicakup hanya sekitar stasiun yang aktif: Selat Singapura/Batam dan Surabaya.
 * Posisi diekstrapolasi dari haluan (COG) dan kecepatan (SOG) sejak waktu laporan terakhir.
 *
 * Sampai akhir 2026 datanya dari aisstream.io, yang tutup permanen 31 Desember 2026.
 */

import type { GeoJSON } from "geojson";
import { titikTujuan } from "../geo";
import { negaraDariMmsi } from "../negara";

export interface KapalAis {
  mmsi: number;
  nama: string;
  lat: number;
  lon: number;
  cog: number | null;
  sog: number | null;
  heading: number | null;
  tipe: number | null;
  kelas: string;
  tujuan: string;
  bendera: string;
  waktu: string; // ISO
  /** kategori sanksi dari OpenSanctions, kosong kalau tidak tersanksi */
  program: string;
}

export const URL_AIS = "https://ais.openwaters.io/v1/vessels";
export const URL_SANKSI = "/data/kapal_tersanksi.json";
/** Kredit yang wajib tampil di tempat datanya tampil. */
export const KREDIT_AIS = "Open Waters AIS";
/**
 * Kotak yang diminta [selatan, barat, utara, timur]; tanpa kunci maksimal 100 derajat persegi per permintaan.
 * Dipilih yang ada stasiunnya; kotak kedua sekalian mencakup Jakarta dan Semarang kalau nanti ada stasiun baru.
 */
export const KOTAK_AIS: [number, number, number, number][] = [
  [-3, 99, 7, 109],
  [-10, 105, 0, 115],
];
/** Kapal yang posisinya lebih tua dari ini tidak diminta (yang sedang melaju dibatasi 30 menit oleh API-nya). */
const UMUR_MAKS = "3h";
/** Laporan yang lebih muda dari ini diberi cincin LIVE. */
const BATAS_LIVE_MS = 10 * 60_000;
const MAKS_EKSTRAPOLASI_MENIT = 90;

/** Jenis kapal dari kode tipe AIS (ITU-R M.1371). */
export function kelasDariTipe(tipe: number | null): string {
  if (tipe == null || tipe <= 0) return "lainnya";
  if (tipe === 35) return "militer";
  if (tipe === 55) return "patroli";
  if (tipe === 51) return "sar";
  if (tipe === 30) return "nelayan";
  if (tipe >= 80 && tipe <= 89) return "tanker";
  if (tipe >= 70 && tipe <= 79) return "kargo";
  if (tipe >= 60 && tipe <= 69) return "penumpang";
  if (tipe === 31 || tipe === 32 || tipe === 52) return "tunda";
  if (tipe === 36 || tipe === 37) return "rekreasi";
  if (tipe >= 40 && tipe <= 49) return "cepat";
  if ([33, 34, 50, 53, 54, 56, 57, 58, 59].includes(tipe)) return "khusus";
  return "lainnya";
}

/** COG AIS dalam derajat; 360 berarti "tidak tersedia" dan dijadikan null. */
export function nilaiCog(v: number | null | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 360 ? v : null;
}

/** SOG AIS dalam knot; 102,3 berarti "tidak tersedia" dan dijadikan null. */
export function nilaiSog(v: number | null | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 102.3 ? v : null;
}

/** Koordinat yang bisa digambar: angka hingga, lintang ±90 dan bujur ±180. */
function koordinatSah(k: Pick<KapalAis, "lat" | "lon">): boolean {
  return Number.isFinite(k.lat) && Number.isFinite(k.lon) && Math.abs(k.lat) <= 90 && Math.abs(k.lon) <= 180;
}

/**
 * Benar kalau laporan `baru` tidak boleh menimpa laporan `lama`: waktunya lebih tua, atau waktunya rusak.
 * Date.parse yang NaN dulu membuat pembandingan selalu salah, sehingga laporan tanpa waktu yang sah
 * menimpa posisi yang masih benar.
 */
function lebihTua(baru: string, lama: string): boolean {
  const tBaru = Date.parse(baru);
  if (!Number.isFinite(tBaru)) return true;
  const tLama = Date.parse(lama);
  return Number.isFinite(tLama) && tLama > tBaru;
}

const teks = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const angka = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Satu fitur GeoJSON dari API menjadi kapal; null untuk yang bukan kapal atau koordinatnya rusak. */
export function bacaKapal(f: unknown): KapalAis | null {
  const { geometry, properties: p } = (f ?? {}) as { geometry?: { coordinates?: unknown }; properties?: Record<string, unknown> };
  const mmsi = angka(p?.mmsi);
  const c = geometry?.coordinates;
  // stasiun pantai, alat bantu navigasi, dan penanda jaring ikut dikirim dengan kind lain
  if (!p || mmsi == null || !Array.isArray(c) || (p.kind != null && p.kind !== "vessel")) return null;
  const tipe = angka(p.type);
  const heading = angka(p.heading);
  const k: KapalAis = {
    mmsi,
    nama: teks(p.name),
    lon: Number(c[0]),
    lat: Number(c[1]),
    cog: nilaiCog(angka(p.cog)),
    sog: nilaiSog(angka(p.sog)),
    heading: heading != null && heading < 360 ? heading : null,
    tipe,
    kelas: kelasDariTipe(tipe),
    tujuan: teks(p.destination),
    bendera: negaraDariMmsi(mmsi)?.nama.id ?? "",
    waktu: teks(p.position_at),
    program: "",
  };
  return koordinatSah(k) ? k : null;
}

async function ambilJson(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export class PelacakKapal {
  /** terisi kalau semua kotak gagal di pengambilan terakhir */
  galat: string | null = null;
  /** kapan data terakhir berhasil diambil (ms), null bila belum pernah */
  diambil: number | null = null;
  /** isi terakhir tiap kotak; kotak yang gagal diambil tetap memakai isi sebelumnya */
  private perKotak: KapalAis[][] = KOTAK_AIS.map(() => []);
  private sanksi: Record<string, string> | null = null;
  private gabungan = new Map<number, KapalAis>();
  private waktuMs = new Map<number, number>();

  async muat(): Promise<void> {
    const sanksi = this.sanksi ? null : ambilJson(URL_SANKSI).catch(() => null);
    const hasil = await Promise.allSettled(
      KOTAK_AIS.map(async (kotak) => {
        const isi = (await ambilJson(`${URL_AIS}?bbox=${kotak.join(",")}&max_age=${UMUR_MAKS}`)) as { features?: unknown };
        if (!Array.isArray(isi?.features)) throw new Error("format AIS tidak dikenal");
        return isi.features.map(bacaKapal).filter((k): k is KapalAis => k !== null);
      }),
    );
    if (sanksi) this.sanksi = (await sanksi) as Record<string, string> | null;
    hasil.forEach((h, i) => {
      if (h.status === "fulfilled") this.perKotak[i] = h.value;
    });
    if (hasil.some((h) => h.status === "fulfilled")) {
      this.diambil = Date.now();
      this.galat = null;
      this.gabung();
    } else {
      const alasan = (hasil[0] as PromiseRejectedResult).reason;
      this.galat = alasan instanceof Error ? alasan.message : String(alasan);
    }
  }

  private gabung(): void {
    this.gabungan.clear();
    this.waktuMs.clear();
    for (const k of this.perKotak.flat()) {
      // Kotaknya bertumpuk sedikit, jadi satu kapal bisa muncul dua kali; yang dipakai laporan terbaru.
      const lama = this.gabungan.get(k.mmsi);
      if (lama && lebihTua(k.waktu, lama.waktu)) continue;
      this.gabungan.set(k.mmsi, { ...k, program: this.sanksi?.[k.mmsi] ?? "" });
      this.waktuMs.set(k.mmsi, Date.parse(k.waktu));
    }
  }

  get jumlah(): number {
    return this.gabungan.size;
  }

  private baru(k: KapalAis, t: number): boolean {
    return t - (this.waktuMs.get(k.mmsi) ?? NaN) < BATAS_LIVE_MS;
  }

  /** Kapal yang laporannya kurang dari 10 menit. */
  jumlahLive(t: number): number {
    let n = 0;
    for (const k of this.gabungan.values()) if (this.baru(k, t)) n++;
    return n;
  }

  /** Menit sejak data terakhir berhasil diambil. */
  umurMenit(t: number): number | null {
    return this.diambil == null ? null : Math.max(0, Math.round((t - this.diambil) / 60_000));
  }

  cari(mmsi: number): KapalAis | undefined {
    return this.gabungan.get(mmsi);
  }

  posisi(k: KapalAis, t: number): [number, number] {
    const t0 = this.waktuMs.get(k.mmsi) ?? t;
    // AIS memakai COG 360 dan SOG 102,3 sebagai "tidak tersedia". Tanpa cek ini
    // kapal bisa digeser ke utara dengan kecepatan 190 km/jam.
    if (k.sog == null || k.cog == null || k.sog < 0.5 || k.sog >= 102.3 || k.cog >= 360) return [k.lon, k.lat];
    // Waktu laporan rusak membuat Date.parse NaN; dulu ekstrapolasinya ikut NaN dan kapal hilang dari peta.
    if (!Number.isFinite(t0)) return [k.lon, k.lat];
    const menit = Math.min(MAKS_EKSTRAPOLASI_MENIT, Math.max(0, (t - t0) / 60000));
    return titikTujuan(k.lon, k.lat, k.cog, k.sog * 1.852 * (menit / 60));
  }

  hitung(t: number): GeoJSON.FeatureCollection {
    const fitur: GeoJSON.Feature[] = [];
    for (const k of this.gabungan.values()) {
      const [lon, lat] = this.posisi(k, t);
      const kode = negaraDariMmsi(k.mmsi)?.kode ?? "";
      // Nama AIS yang hanya berisi spasi (atau padding "@") dulu lolos sebagai nama dan labelnya kosong.
      const nama = (k.nama ?? "").replace(/@/g, "").trim() || String(k.mmsi);
      fitur.push({
        type: "Feature",
        properties: {
          id: `kapal-${k.mmsi}`,
          mmsi: k.mmsi,
          nama,
          label: kode ? `${nama} (${kode})` : nama,
          negara: kode,
          kelas: k.kelas,
          tipe: k.tipe,
          sog: k.sog,
          cog: k.cog,
          arah: k.heading != null && k.heading < 360 ? k.heading : (k.cog ?? 0),
          tujuan: k.tujuan,
          bendera: k.bendera,
          waktu: k.waktu,
          tersanksi: k.program !== "",
          program: k.program,
          live: this.baru(k, t),
          lon,
          lat,
        },
        geometry: { type: "Point", coordinates: [lon, lat] },
      });
    }
    return { type: "FeatureCollection", features: fitur };
  }
}
