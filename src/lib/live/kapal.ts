/**
 * Kapal dari AIS: dua sumber digabung.
 *  1. Snapshot (scripts/ambil_ais.py, GitHub Actions menyimak terus dan menulis tiap 30 menit, cabang `data`): cakupan luas.
 *  2. Live (/api/kapal, aisstream.io lewat server, tiap ±60 detik): posisi segar untuk kapal yang
 *     sedang memancar. Kalau rute live tidak tersedia (kunci belum dipasang), hanya snapshot yang dipakai.
 * Posisi diekstrapolasi dari haluan (COG) dan kecepatan (SOG) sejak waktu laporan terakhir.
 */

import type { GeoJSON } from "geojson";
import { titikTujuan } from "../geo";
import { negaraDariMmsi } from "../negara";

export interface KapalSnapshot {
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
  tersanksi: boolean;
  program?: string;
  /** "live" bila dari aisstream langsung, "snapshot" bila dari berkas 30 menit */
  sumber?: "live" | "snapshot";
}

export interface SnapshotAis {
  diambil: string;
  durasi_detik: number;
  kotak?: number[];
  jumlah: number;
  kapal: KapalSnapshot[];
  sumber?: string;
}

export const URL_SNAPSHOT_RAW = "https://raw.githubusercontent.com/Avalon2222/eye-of-garuda/data/kapal.json";
const MAKS_EKSTRAPOLASI_MENIT = 90;

/** COG AIS dalam derajat; 360 berarti "tidak tersedia" dan dijadikan null (sama seperti snapshot). */
export function nilaiCog(v: number | null | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 360 ? v : null;
}

/** SOG AIS dalam knot; 102,3 berarti "tidak tersedia" dan dijadikan null (sama seperti snapshot). */
export function nilaiSog(v: number | null | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 102.3 ? v : null;
}

/** Koordinat yang bisa digambar: angka hingga, lintang ±90 dan bujur ±180. */
function koordinatSah(k: Pick<KapalSnapshot, "lat" | "lon">): boolean {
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

export class PelacakKapal {
  snapshot: SnapshotAis | null = null;
  live: SnapshotAis | null = null;
  galat: string | null = null;
  /** null = belum dicoba, false = rute live tidak tersedia (kunci belum dipasang) */
  liveTersedia: boolean | null = null;
  private gabungan = new Map<number, KapalSnapshot>();
  private waktuMs = new Map<number, number>();

  async muat(): Promise<void> {
    for (const url of [URL_SNAPSHOT_RAW, "/data/kapal.json"]) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const s = (await res.json()) as SnapshotAis;
        if (!Array.isArray(s.kapal)) throw new Error("format snapshot tidak dikenal");
        this.snapshot = s;
        this.galat = null;
        this.gabung();
        return;
      } catch (e) {
        this.galat = e instanceof Error ? e.message : String(e);
      }
    }
  }

  /** Ambil posisi live dari /api/kapal. Diam-diam menyerah bila rute membalas 503 (kunci belum ada). */
  async muatLive(): Promise<void> {
    if (this.liveTersedia === false) return;
    try {
      const res = await fetch("/api/kapal", { cache: "no-store" });
      if (res.status === 503) {
        this.liveTersedia = false;
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const s = (await res.json()) as SnapshotAis;
      if (!Array.isArray(s.kapal)) throw new Error("format live tidak dikenal");
      this.live = s;
      this.liveTersedia = true;
      this.gabung();
    } catch {
      /* biarkan snapshot yang bekerja */
    }
  }

  private gabung(): void {
    this.gabungan.clear();
    this.waktuMs.clear();
    for (const k of this.snapshot?.kapal ?? []) {
      if (!koordinatSah(k)) continue;
      // Snapshot bisa memuat satu MMSI dua kali (dua laporan dalam jendela 30 menit). Yang dipakai laporan
      // terbaru, bukan yang kebetulan tertulis terakhir; kalau tidak, kapal bisa tampil di posisi lamanya.
      const lama = this.gabungan.get(k.mmsi);
      if (lama && lebihTua(k.waktu, lama.waktu)) continue;
      this.gabungan.set(k.mmsi, { ...k, sumber: "snapshot" });
    }
    for (const k of this.live?.kapal ?? []) {
      // Posisi live yang rusak (null, NaN, lat 91) tidak boleh menimpa posisi snapshot yang masih benar.
      if (!koordinatSah(k)) continue;
      const lama = this.gabungan.get(k.mmsi);
      // Laporan live bisa lebih tua dari snapshot (cache rute live, kapal berhenti memancar); dulu posisi
      // basi itu menimpa posisi snapshot yang lebih baru dan kapal melompat mundur.
      if (lama && lebihTua(k.waktu, lama.waktu)) continue;
      this.gabungan.set(k.mmsi, {
        ...(lama ?? {}),
        ...k,
        nama: k.nama || lama?.nama || "",
        tipe: k.tipe ?? lama?.tipe ?? null,
        kelas: k.tipe != null || !lama ? k.kelas : lama.kelas,
        tujuan: k.tujuan || lama?.tujuan || "",
        bendera: k.bendera || lama?.bendera || "",
        tersanksi: lama?.tersanksi ?? k.tersanksi,
        program: lama?.program,
        sumber: "live",
      });
    }
    for (const k of this.gabungan.values()) {
      if (!k.bendera) k.bendera = negaraDariMmsi(k.mmsi)?.nama.id ?? "";
      this.waktuMs.set(k.mmsi, Date.parse(k.waktu));
    }
  }

  get jumlah(): number {
    return this.gabungan.size;
  }

  get jumlahLive(): number {
    return this.live?.kapal.length ?? 0;
  }

  /** Menit sejak data terbaru (live bila ada, kalau tidak snapshot). */
  umurMenit(t: number): number | null {
    if (this.gabungan.size === 0) return null;
    // "diambil" yang rusak dulu tampil sebagai "NaN menit lalu" di panel status. Kalau waktu live rusak,
    // waktu snapshot yang masih benar dipakai, bukan langsung menyerah.
    const ms = [this.live?.diambil, this.snapshot?.diambil].map((v) => (v ? Date.parse(v) : NaN)).find(Number.isFinite);
    if (ms === undefined) return null;
    return Math.max(0, Math.round((t - ms) / 60000));
  }

  cari(mmsi: number): KapalSnapshot | undefined {
    return this.gabungan.get(mmsi);
  }

  posisi(k: KapalSnapshot, t: number): [number, number] {
    const t0 = this.waktuMs.get(k.mmsi) ?? t;
    // AIS memakai COG 360 dan SOG 102,3 sebagai "tidak tersedia". Data live dari /api/kapal belum disaring
    // seperti snapshot, jadi tanpa cek ini kapal bisa digeser ke utara dengan kecepatan 190 km/jam.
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
          tersanksi: k.tersanksi,
          program: k.program ?? "",
          sumber: k.sumber ?? "snapshot",
          lon,
          lat,
        },
        geometry: { type: "Point", coordinates: [lon, lat] },
      });
    }
    return { type: "FeatureCollection", features: fitur };
  }
}
