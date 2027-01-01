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
    expect(statusKesegaran(30 * JAM, "harian")).toBe("segar");
    expect(statusKesegaran(60 * JAM, "harian")).toBe("agak_lama");
    expect(statusKesegaran(300 * JAM, "harian")).toBe("lama");
    expect(statusKesegaran(40 * 24 * JAM, "bulanan")).toBe("agak_lama");
    expect(statusKesegaran(9999 * JAM, "statis")).toBe("statis");
  });

  it("umur kosong, bukan angka, atau negatif", () => {
    expect(statusKesegaran(null, "harian")).toBe("kosong");
    expect(statusKesegaran(Number.NaN, "harian")).toBe("kosong");
    expect(statusKesegaran(-5_000, "harian")).toBe("segar");
  });

  it("batas segar selalu lebih kecil dari batas agak lama", () => {
    for (const batas of Object.values(BATAS_IRAMA)) if (batas) expect(batas[0]).toBeLessThan(batas[1]);
  });
});

const SUMBER: SumberKesegaran[] = [
  { kunci: "fresh_src_satellites", waktu: "2026-12-05T03:00:00Z", irama: "harian" },
  { kunci: "fresh_src_sipri", waktu: null, irama: "bulanan" },
  { kunci: "fresh_src_layers", waktu: "2026-11-12", irama: "statis" },
];

describe("hitungKesegaran", () => {
  it("yang bermasalah di atas, umur dihitung dari sekarang", () => {
    const baris = hitungKesegaran(SUMBER, SEKARANG);
    expect(baris.map((b) => b.status)).toEqual(["kosong", "segar", "statis"]);
    expect(baris[0].kunci).toBe("fresh_src_sipri");
    expect(baris[0].tanggal).toBeNull();
    expect(baris[1].umurMs).toBe(1 * JAM);
  });

  it("ringkasan menghitung sumber yang perlu dicek", () => {
    expect(ringkasKesegaran(hitungKesegaran(SUMBER, SEKARANG))).toEqual({ total: 3, perhatian: 1 });
    expect(ringkasKesegaran([])).toEqual({ total: 0, perhatian: 0 });
  });
});

describe("teks kesegaran", () => {
  const baris = hitungKesegaran(SUMBER, SEKARANG);
  it("tanggal + umur dalam dua bahasa", () => {
    const satelit = baris.find((b) => b.kunci === "fresh_src_satellites")!;
    expect(teksWaktu(satelit, "en")).toBe("5 Dec 2026 · 1 h ago");
    expect(teksKesegaran(satelit, "id")).toBe("Katalog satelit (TLE): 5 Des 2026 · 1 jam lalu (segar)");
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
    expect(baris).toContain("Satellite catalogue (TLE),2026-12-05T03:00:00.000Z,1,harian,segar");
    expect(baris).toContain("SIPRI arms imports,,,bulanan,kosong");
  });
});

describe("ambilSumberKesegaran", () => {
  it("pakai cabang data dulu, lalu berkas bawaan; galat dan cap rusak dilewati", async () => {
    const isi: Record<string, unknown> = {
      [URL_KATALOG_RAW]: { dibangun: "1970-01-01T00:00:00Z" },
      "/data/satelit.json": { dibangun: "2026-12-04T23:41Z" },
      "/data/sipri.json": { diambil: "2026-11-07" },
      "/data/meta.json": { dibangun: "2026-11-12" },
    };
    const diminta: string[] = [];
    const sumber = await ambilSumberKesegaran(async (url) => {
      diminta.push(url);
      if (url === URL_SIPRI_RAW) throw new Error("404");
      return isi[url];
    });
    expect(sumber.map((s) => s.waktu)).toEqual(["2026-12-04T23:41Z", "2026-11-07", "2026-11-12"]);
    expect(diminta).toContain("/data/satelit.json");
  });

  it("semua gagal tetap memberi tiga sumber tanpa cap waktu", async () => {
    const sumber = await ambilSumberKesegaran(async () => {
      throw new Error("offline");
    });
    expect(sumber).toHaveLength(3);
    expect(sumber.every((s) => s.waktu === null)).toBe(true);
  });
});
