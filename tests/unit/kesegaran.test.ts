import { describe, expect, it } from "vitest";
import {
  ambilSumberKesegaran,
  BATAS_IRAMA,
  hitungKesegaran,
  kesegaranCsv,
  ringkasKesegaran,
  statusKesegaran,
  teksKesegaran,
  teksWaktu,
  waktuSah,
  type SumberKesegaran,
} from "@/lib/kesegaran";
import { URL_SNAPSHOT_RAW } from "@/lib/live/kapal";
import { URL_KATALOG_RAW } from "@/lib/live/satelit";
import { URL_SIPRI_RAW } from "@/lib/analisis";

const JAM = 3_600_000;
const SEKARANG = Date.parse("2026-12-05T04:00:00Z");

describe("waktuSah", () => {
  it("membaca ISO dan menolak teks rusak atau cap pengganti 1970", () => {
    expect(waktuSah("2026-12-04T11:06Z")?.toISOString()).toBe("2026-12-04T11:06:00.000Z");
    expect(waktuSah("2026-11-07")?.getUTCDate()).toBe(7);
    expect(waktuSah("1970-01-01T00:00:00Z")).toBeNull();
    expect(waktuSah("kemarin")).toBeNull();
    expect(waktuSah(null)).toBeNull();
    expect(waktuSah("")).toBeNull();
  });
});

describe("statusKesegaran", () => {
  it("mengikuti batas tiap irama", () => {
    expect(statusKesegaran(1 * JAM, "snapshot")).toBe("segar");
    expect(statusKesegaran(5 * JAM, "snapshot")).toBe("agak_lama");
    expect(statusKesegaran(30 * JAM, "snapshot")).toBe("lama");
    expect(statusKesegaran(30 * JAM, "harian")).toBe("segar");
    expect(statusKesegaran(40 * 24 * JAM, "bulanan")).toBe("agak_lama");
    expect(statusKesegaran(9999 * JAM, "statis")).toBe("statis");
  });

  it("umur kosong, bukan angka, atau negatif", () => {
    expect(statusKesegaran(null, "harian")).toBe("kosong");
    expect(statusKesegaran(Number.NaN, "harian")).toBe("kosong");
    expect(statusKesegaran(-5_000, "snapshot")).toBe("segar");
  });

  it("batas segar selalu lebih kecil dari batas agak lama", () => {
    for (const batas of Object.values(BATAS_IRAMA)) if (batas) expect(batas[0]).toBeLessThan(batas[1]);
  });
});

const SUMBER: SumberKesegaran[] = [
  { kunci: "fresh_src_ships", waktu: "2026-12-05T03:00:00Z", irama: "snapshot" },
  { kunci: "fresh_src_satellites", waktu: "2026-11-20T00:00:00Z", irama: "harian" },
  { kunci: "fresh_src_sipri", waktu: null, irama: "bulanan" },
  { kunci: "fresh_src_layers", waktu: "2026-11-12", irama: "statis" },
];

describe("hitungKesegaran", () => {
  it("yang bermasalah di atas, umur dihitung dari sekarang", () => {
    const baris = hitungKesegaran(SUMBER, SEKARANG);
    expect(baris.map((b) => b.status)).toEqual(["lama", "kosong", "segar", "statis"]);
    expect(baris[0].kunci).toBe("fresh_src_satellites");
    expect(baris[2].umurMs).toBe(1 * JAM);
    expect(baris[1].tanggal).toBeNull();
  });

  it("ringkasan menghitung sumber yang perlu dicek", () => {
    expect(ringkasKesegaran(hitungKesegaran(SUMBER, SEKARANG))).toEqual({ total: 4, perhatian: 2 });
    expect(ringkasKesegaran([])).toEqual({ total: 0, perhatian: 0 });
  });
});

describe("teks kesegaran", () => {
  const baris = hitungKesegaran(SUMBER, SEKARANG);
  it("tanggal + umur dalam dua bahasa", () => {
    const kapal = baris.find((b) => b.kunci === "fresh_src_ships")!;
    expect(teksWaktu(kapal, "en")).toBe("5 Dec 2026 · 1 h ago");
    expect(teksKesegaran(kapal, "id")).toBe("Snapshot kapal AIS: 5 Des 2026 · 1 jam lalu (segar)");
  });

  it("sumber tanpa cap waktu tampil sebagai strip", () => {
    const sipri = baris.find((b) => b.kunci === "fresh_src_sipri")!;
    expect(teksKesegaran(sipri, "en")).toBe("SIPRI arms imports: - (no timestamp)");
  });
});

describe("kesegaranCsv", () => {
  it("satu baris per sumber, umur dalam jam", () => {
    const csv = kesegaranCsv(hitungKesegaran(SUMBER, SEKARANG), "en");
    const baris = csv.replace("﻿", "").trim().split("\n");
    expect(baris[0]).toBe("sumber,waktu,umur_jam,jadwal,status");
    expect(baris).toContain("AIS ship snapshot,2026-12-05T03:00:00.000Z,1,snapshot,segar");
    expect(baris).toContain("SIPRI arms imports,,,bulanan,kosong");
  });
});

describe("ambilSumberKesegaran", () => {
  it("pakai cabang data dulu, lalu berkas bawaan; galat dan cap rusak dilewati", async () => {
    const isi: Record<string, unknown> = {
      [URL_SNAPSHOT_RAW]: { diambil: "1970-01-01T00:00:00Z" },
      "/data/kapal.json": { diambil: "2026-12-05T02:00:00Z" },
      [URL_KATALOG_RAW]: { dibangun: "2026-12-04T23:41Z" },
      "/data/satelit.json": { dibangun: "2026-11-05T15:09Z" },
      "/data/sipri.json": { diambil: "2026-11-07" },
      "/data/meta.json": { dibangun: "2026-11-12" },
    };
    const diminta: string[] = [];
    const sumber = await ambilSumberKesegaran(async (url) => {
      diminta.push(url);
      if (url === URL_SIPRI_RAW) throw new Error("404");
      return isi[url];
    });
    expect(sumber.map((s) => s.waktu)).toEqual(["2026-12-05T02:00:00Z", "2026-12-04T23:41Z", "2026-11-07", "2026-11-12"]);
    expect(diminta).not.toContain("/data/satelit.json");
  });

  it("semua gagal tetap memberi empat sumber tanpa cap waktu", async () => {
    const sumber = await ambilSumberKesegaran(async () => {
      throw new Error("offline");
    });
    expect(sumber).toHaveLength(4);
    expect(sumber.every((s) => s.waktu === null)).toBe(true);
  });
});
