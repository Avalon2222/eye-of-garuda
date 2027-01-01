import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GeoJSON } from "geojson";
import { jarakKm } from "@/lib/geo";
import { KOTAK_AIS, PelacakKapal, URL_AIS, URL_SANKSI, bacaKapal, kelasDariTipe, nilaiCog, nilaiSog } from "@/lib/live/kapal";
import { negaraDariMmsi } from "@/lib/negara";
import { bacaData } from "./bantu";

const T0 = Date.parse("2026-11-12T00:00:00Z");
const MENIT = 60_000;
const iso = (menit: number) => new Date(T0 + menit * MENIT).toISOString();

/** Fitur seperti yang dibalas Open Waters; nilai undefined tidak ikut dikirim, persis API aslinya. */
function kapal({ lat = 0, lon = 105, ...p }: Record<string, unknown>) {
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: [lon, lat] },
    properties: { kind: "vessel", mmsi: 525000001, name: "KM UJI", cog: 90, sog: 10, heading: 90, type: 70, destination: "BATAM", position_at: iso(0), ...p },
  };
}

type Isi = unknown[] | number;

/** fetch palsu per kotak; angka berarti status HTTP tanpa isi. */
function pasangFetch(barat: Isi, timur: Isi = [], sanksi: Record<string, string> | number = {}) {
  const balas = (isi: unknown) => (typeof isi === "number" ? new Response("{}", { status: isi }) : new Response(JSON.stringify(isi), { status: 200 }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url === URL_SANKSI) return balas(sanksi);
      const isi = url.includes(`bbox=${KOTAK_AIS[0].join(",")}&`) ? barat : timur;
      return balas(typeof isi === "number" ? isi : { type: "FeatureCollection", features: isi });
    }),
  );
}

beforeEach(() => {
  vi.useFakeTimers({ now: T0, toFake: ["Date"] });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function muatBaru(...isi: Parameters<typeof pasangFetch>): Promise<PelacakKapal> {
  pasangFetch(...isi);
  const p = new PelacakKapal();
  await p.muat();
  return p;
}

describe("ekstrapolasi posisi kapal", () => {
  it("kapal 10 knot ke timur bergeser 18,52 km dalam satu jam", async () => {
    const p = await muatBaru([kapal({})]);
    const k = p.cari(525000001)!;
    const [lon, lat] = p.posisi(k, T0 + 60 * MENIT);
    expect(jarakKm(105, 0, lon, lat)).toBeCloseTo(18.52, 2);
    expect(lon).toBeGreaterThan(105);
    expect(lat).toBeCloseTo(0, 4);
  });

  it("kapal yang nyaris diam atau tanpa haluan tidak digeser", async () => {
    const p = await muatBaru([kapal({ mmsi: 1, sog: 0.2 }), kapal({ mmsi: 2, cog: undefined }), kapal({ mmsi: 3, sog: undefined })]);
    for (const mmsi of [1, 2, 3]) expect(p.posisi(p.cari(mmsi)!, T0 + 30 * MENIT)).toEqual([105, 0]);
  });

  it("COG 360 dan SOG 102,3 (kode AIS 'tidak tersedia') tidak menggeser kapal", async () => {
    const p = await muatBaru([kapal({ mmsi: 1, cog: 360 }), kapal({ mmsi: 2, sog: 102.3 })]);
    for (const mmsi of [1, 2]) expect(p.posisi(p.cari(mmsi)!, T0 + 30 * MENIT)).toEqual([105, 0]);
  });

  it("ekstrapolasi berhenti di 90 menit supaya data basi tidak melantur", async () => {
    const p = await muatBaru([kapal({})]);
    const k = p.cari(525000001)!;
    const sembilanPuluh = p.posisi(k, T0 + 90 * MENIT);
    const limaJam = p.posisi(k, T0 + 300 * MENIT);
    expect(limaJam).toEqual(sembilanPuluh);
    expect(jarakKm(105, 0, ...sembilanPuluh)).toBeCloseTo(27.78, 2);
  });

  it("waktu sebelum laporan tidak memundurkan kapal", async () => {
    const p = await muatBaru([kapal({})]);
    const [lon, lat] = p.posisi(p.cari(525000001)!, T0 - 10 * MENIT);
    expect(lon).toBeCloseTo(105, 9);
    expect(lat).toBeCloseTo(0, 9);
  });
});

describe("nilai AIS", () => {
  it("COG 360 dan SOG 102,3 jadi null", () => {
    expect(nilaiCog(359.9)).toBe(359.9);
    expect(nilaiCog(360)).toBeNull();
    expect(nilaiCog(undefined)).toBeNull();
    expect(nilaiSog(12.4)).toBe(12.4);
    expect(nilaiSog(102.3)).toBeNull();
    expect(nilaiSog(-1)).toBeNull();
    expect(nilaiSog(Number.NaN)).toBeNull();
  });
});

describe("negara dari MMSI", () => {
  it.each([
    [525123456, "IDN"], // kapal biasa
    [985251234, "IDN"], // kapal kecil milik kapal induk
    [995631234, "SGP"], // alat bantu navigasi
    [853312345, "MYS"], // VHF genggam
    ["005251234", "IDN"], // stasiun pantai
    [111525123, "IDN"], // pesawat SAR
  ])("%s -> %s", (mmsi, kode) => {
    expect(negaraDariMmsi(mmsi)?.kode).toBe(kode);
  });
});

describe("membaca fitur Open Waters", () => {
  it("kolomnya dipetakan, yang tidak dikirim jadi kosong", () => {
    expect(bacaKapal(kapal({ name: "  KM UJI ", heading: 511 }))).toEqual({
      mmsi: 525000001, nama: "KM UJI", lat: 0, lon: 105, cog: 90, sog: 10, heading: null,
      tipe: 70, kelas: "kargo", tujuan: "BATAM", bendera: "Indonesia", waktu: iso(0), program: "",
    });
    expect(bacaKapal(kapal({ name: undefined, type: undefined, destination: undefined }))).toMatchObject({ nama: "", tipe: null, kelas: "lainnya", tujuan: "" });
  });

  it("yang bukan kapal, tanpa MMSI, atau koordinatnya rusak dibuang", () => {
    expect(bacaKapal(kapal({ kind: "aton" }))).toBeNull();
    expect(bacaKapal(kapal({ mmsi: undefined }))).toBeNull();
    expect(bacaKapal(kapal({ lat: 95 }))).toBeNull();
    expect(bacaKapal({ type: "Feature", geometry: null, properties: { mmsi: 1 } })).toBeNull();
    expect(bacaKapal(null)).toBeNull();
  });

  it.each([[35, "militer"], [55, "patroli"], [51, "sar"], [30, "nelayan"], [84, "tanker"], [70, "kargo"], [60, "penumpang"], [52, "tunda"], [0, "lainnya"], [null, "lainnya"]])("tipe %s -> %s", (tipe, kelas) => {
    expect(kelasDariTipe(tipe as number | null)).toBe(kelas);
  });
});

describe("pengambilan per kotak", () => {
  it("tiap kotak muat di batas 100 derajat persegi tanpa kunci, urutannya lintang dulu", async () => {
    for (const [s, b, u, t] of KOTAK_AIS) {
      expect((u - s) * (t - b)).toBeLessThanOrEqual(100);
      expect(u).toBeGreaterThan(s);
      expect(Math.abs(u)).toBeLessThanOrEqual(90);
      expect(b).toBeGreaterThan(90);
    }
    await muatBaru([]);
    const url = vi.mocked(fetch).mock.calls.map(([u]) => String(u)).filter((u) => u.startsWith(URL_AIS));
    expect(url).toHaveLength(KOTAK_AIS.length);
  });

  it("kapal kedua kotak digabung", async () => {
    const p = await muatBaru([kapal({ mmsi: 1 }), kapal({ mmsi: 2 })], [kapal({ mmsi: 3 })]);
    expect(p.jumlah).toBe(3);
    expect(p.galat).toBeNull();
  });

  it("kapal yang muncul di dua kotak memakai laporan terbaru", async () => {
    const p = await muatBaru([kapal({ lat: 1, lon: 108, position_at: iso(-1) })], [kapal({ lat: 2, lon: 107, position_at: iso(-9) })]);
    expect(p.jumlah).toBe(1);
    expect(p.cari(525000001)).toMatchObject({ lat: 1, lon: 108 });
  });

  it("waktu_rusak: laporan dengan waktu yang tidak terbaca tidak menimpa posisi yang sah", async () => {
    const p = await muatBaru([kapal({}), kapal({ lon: 120, lat: 5, position_at: "tidak ada" })], [kapal({ lon: 110, lat: -8, position_at: "" })]);
    expect(p.cari(525000001)).toMatchObject({ lon: 105, lat: 0 });
  });

  it("satu kotak gagal: kotak lain tetap diperbarui, isi lamanya dipertahankan", async () => {
    const p = await muatBaru([kapal({ mmsi: 1 })], [kapal({ mmsi: 2, lat: -7 })]);
    pasangFetch(429, [kapal({ mmsi: 2, lat: -8, position_at: iso(2) })]);
    await p.muat();
    expect(p.galat).toBeNull();
    expect(p.cari(1)).toBeDefined();
    expect(p.cari(2)?.lat).toBe(-8);
  });

  it("semua gagal: galat terisi, kapal dan umur datanya tidak berubah", async () => {
    const p = await muatBaru([kapal({})]);
    vi.setSystemTime(T0 + 30 * MENIT);
    pasangFetch(500, 500);
    await p.muat();
    expect(p.galat).toBe("HTTP 500");
    expect(p.jumlah).toBe(1);
    expect(p.umurMenit(Date.now())).toBe(30);
  });

  it("belum pernah berhasil: tidak ada umur data", async () => {
    const p = await muatBaru(500, 500);
    expect(p.umurMenit(T0)).toBeNull();
    expect(p.jumlah).toBe(0);
  });
});

describe("kapal tersanksi", () => {
  it("dicocokkan lewat MMSI", async () => {
    const p = await muatBaru([kapal({ mmsi: 1 }), kapal({ mmsi: 2 })], [], { 2: "US-UJI" });
    const props = Object.fromEntries(p.hitung(T0).features.map((f) => [f.properties?.mmsi, f.properties]));
    expect(props[1]).toMatchObject({ tersanksi: false, program: "" });
    expect(props[2]).toMatchObject({ tersanksi: true, program: "US-UJI" });
  });

  it("daftar yang gagal dimuat dicoba lagi, yang sudah ada tidak diambil ulang", async () => {
    const p = await muatBaru([kapal({ mmsi: 2 })], [], 500);
    expect(p.cari(2)?.program).toBe("");
    pasangFetch([kapal({ mmsi: 2 })], [], { 2: "US-UJI" });
    await p.muat();
    await p.muat();
    expect(p.cari(2)?.program).toBe("US-UJI");
    expect(vi.mocked(fetch).mock.calls.filter(([u]) => u === URL_SANKSI)).toHaveLength(1);
  });

  it("berkas bawaannya berisi MMSI dan programnya", () => {
    const isi = Object.entries(bacaData("kapal_tersanksi.json") as Record<string, string>);
    expect(isi.length).toBeGreaterThan(1000);
    expect(isi.every(([mmsi, program]) => /^\d+$/.test(mmsi) && program.length > 0)).toBe(true);
  });
});

describe("GeoJSON kapal", () => {
  it("berisi label negara, dan cincin LIVE hanya untuk laporan di bawah 10 menit", async () => {
    const p = await muatBaru([kapal({ mmsi: 525000001 }), kapal({ mmsi: 563000002, position_at: iso(-12) })]);
    const baca = (t: number) => Object.fromEntries(p.hitung(t).features.map((f) => [f.properties?.mmsi, f.properties]));
    const props = baca(T0);
    expect(props[525000001]).toMatchObject({ id: "kapal-525000001", label: "KM UJI (IDN)", live: true });
    expect(props[563000002]).toMatchObject({ live: false });
    expect(props[563000002]?.bendera).toMatch(/Singap/);
    expect(p.jumlahLive(T0)).toBe(1);
    expect(baca(T0 + 11 * MENIT)[525000001]?.live).toBe(false);
    expect(p.jumlahLive(T0 + 11 * MENIT)).toBe(0);
  });

  it("waktu laporan rusak: kapal tetap di posisi terakhirnya, bukan NaN, dan tidak LIVE", async () => {
    const p = await muatBaru([kapal({ position_at: "bukan-waktu" }), kapal({ mmsi: 2, position_at: undefined })]);
    expect(p.posisi(p.cari(525000001)!, T0 + 30 * MENIT)).toEqual([105, 0]);
    const fitur = p.hitung(T0).features;
    expect(fitur.flatMap((f) => (f.geometry as GeoJSON.Point).coordinates).every(Number.isFinite)).toBe(true);
    expect(fitur.every((f) => f.properties?.live === false)).toBe(true);
  });

  it("nama_spasi_pakai_mmsi: label jatuh ke MMSI, padding @ dibuang", async () => {
    const p = await muatBaru([kapal({ mmsi: 525000001, name: "     " }), kapal({ mmsi: 525000002, name: "KM UJI@@@@" })]);
    const props = Object.fromEntries(p.hitung(T0).features.map((f) => [f.properties?.mmsi, f.properties]));
    expect(props[525000001]?.nama).toBe("525000001");
    expect(props[525000001]?.label).toBe("525000001 (IDN)");
    expect(props[525000002]?.nama).toBe("KM UJI");
  });
});
