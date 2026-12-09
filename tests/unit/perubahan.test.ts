import { describe, expect, it } from "vitest";
import {
  ambilPerubahan,
  NAMA_BERKAS_PERUBAHAN,
  perubahanCsv,
  arahPerubahan,
  bandingkanSumber,
  hitungSumber,
  ringkasPerubahan,
  SUMBER_PERUBAHAN,
  teksDelta,
  teksPerubahan,
  URL_PERUBAHAN,
  type Hitungan,
} from "@/lib/perubahan";
import { URL_SNAPSHOT_RAW } from "@/lib/live/kapal";
import { URL_KATALOG_RAW } from "@/lib/live/satelit";
import { URL_SIPRI_RAW } from "@/lib/analisis";
import { terjemah } from "@/lib/i18n";
import { bacaData } from "./bantu";

const h = (nilai: number | null, waktu: string | null = null): Hitungan => ({ nilai, waktu });

describe("hitungSumber", () => {
  it("menghitung daftar kapal dan satelit, memakai total TIV untuk SIPRI", () => {
    expect(hitungSumber("ships", { diambil: "2026-12-09T05:00:00Z", jumlah: 99, kapal: [{}, {}, {}] })).toEqual({
      nilai: 3,
      waktu: "2026-12-09T05:00:00Z",
    });
    expect(hitungSumber("satellites", { dibangun: "2026-12-09", satelit: new Array(900).fill({}) })).toEqual({
      nilai: 900,
      waktu: "2026-12-09",
    });
    expect(hitungSumber("sipri", { diambil: "2026-12-01", total_tiv_juta: 9858 })).toEqual({ nilai: 9858, waktu: "2026-12-01" });
  });

  it("jatuh ke kolom jumlah kalau daftarnya tidak ada, dan null kalau isinya rusak", () => {
    expect(hitungSumber("ships", { jumlah: 12 })).toEqual({ nilai: 12, waktu: null });
    expect(hitungSumber("ships", { diambil: "1970-01-01T00:00:00Z", kapal: [] })).toEqual({ nilai: 0, waktu: null });
    expect(hitungSumber("satellites", null)).toEqual({ nilai: null, waktu: null });
    expect(hitungSumber("sipri", "bukan objek")).toEqual({ nilai: null, waktu: null });
    expect(hitungSumber("sipri", { total_tiv_juta: "9858" })).toEqual({ nilai: null, waktu: null });
  });

  it("membaca berkas bawaan situs tanpa error", () => {
    expect(hitungSumber("ships", bacaData("kapal.json")).nilai).toBe(0);
    expect(hitungSumber("satellites", bacaData("satelit.json")).nilai).toBe(900);
    const sipri = hitungSumber("sipri", bacaData("sipri.json"));
    expect(sipri.nilai).toBeGreaterThan(0);
    expect(sipri.waktu).not.toBeNull();
  });
});

describe("bandingkanSumber", () => {
  it("menentukan arah dan selisih", () => {
    expect(bandingkanSumber("ships", h(0), h(212))).toMatchObject({ kunci: "change_src_ships", delta: 212, arah: "naik" });
    expect(bandingkanSumber("satellites", h(900), h(897))).toMatchObject({ delta: -3, arah: "turun" });
    expect(bandingkanSumber("sipri", h(9858), h(9858))).toMatchObject({ delta: 0, arah: "sama" });
    expect(bandingkanSumber("sipri", h(9858), h(null))).toMatchObject({ delta: null, arah: "kosong" });
    expect(arahPerubahan(null, 5)).toBe("kosong");
  });

  it("ringkasan menghitung yang berubah termasuk yang tidak terbaca", () => {
    const baris = [
      bandingkanSumber("ships", h(0), h(212)),
      bandingkanSumber("satellites", h(900), h(900)),
      bandingkanSumber("sipri", h(9858), h(null)),
    ];
    expect(ringkasPerubahan(baris)).toEqual({ total: 3, berubah: 2 });
    expect(ringkasPerubahan([])).toEqual({ total: 0, berubah: 0 });
    expect(SUMBER_PERUBAHAN).toEqual(["ships", "satellites", "sipri"]);
  });
});

describe("teks perubahan", () => {
  it("delta bertanda dengan pemisah ribuan sesuai bahasa", () => {
    expect(teksDelta(1234, "en")).toBe("+1,234");
    expect(teksDelta(1234, "id")).toBe("+1.234");
    expect(teksDelta(-3, "id")).toBe("−3");
    expect(teksDelta(0, "en")).toBe("0");
    expect(teksDelta(null, "en")).toBe("?");
  });

  it("satu kalimat per sumber dengan tanggal kedua versi", () => {
    const b = bandingkanSumber("ships", h(0, "2026-11-12T00:00:00Z"), h(1212, "2026-12-09T05:00:00Z"));
    expect(teksPerubahan(b, "id")).toBe(`${terjemah("id", "change_src_ships")}: 0 → 1.212 (+1.212), versi bawaan 12 Nov 2026, live 9 Des 2026`);
    expect(teksPerubahan(b, "en")).toBe(`${terjemah("en", "change_src_ships")}: 0 → 1,212 (+1,212), bundled 12 Nov 2026, live 9 Dec 2026`);
    const kosong = bandingkanSumber("sipri", h(9858, "2026-12-01"), h(null));
    expect(teksPerubahan(kosong, "en")).toContain("9,858 → ? (?)");
    expect(teksPerubahan(kosong, "en")).toContain("live ?");
  });
});

describe("ambilPerubahan", () => {
  const isi: Record<string, unknown> = {
    "/data/kapal.json": { diambil: "2026-11-12T00:00:00Z", kapal: [] },
    [URL_SNAPSHOT_RAW]: { diambil: "2026-12-09T05:00:00Z", kapal: [{}, {}] },
    "/data/satelit.json": { dibangun: "2026-11-12", satelit: [{}, {}, {}] },
    [URL_KATALOG_RAW]: { dibangun: "2026-12-09", satelit: [{}, {}, {}] },
    "/data/sipri.json": { diambil: "2026-11-01", total_tiv_juta: 9800 },
  };

  it("memasangkan berkas bawaan dengan versi live dan menoleransi yang gagal", async () => {
    const diminta: string[] = [];
    const baris = await ambilPerubahan(async (url) => {
      diminta.push(url);
      if (url === URL_SIPRI_RAW) throw new Error("offline");
      return isi[url];
    });
    expect(baris.map((b) => b.sumber)).toEqual(["ships", "satellites", "sipri"]);
    expect(baris[0]).toMatchObject({ delta: 2, arah: "naik", baru: { nilai: 2, waktu: "2026-12-09T05:00:00Z" } });
    expect(baris[1]).toMatchObject({ delta: 0, arah: "sama" });
    expect(baris[2]).toMatchObject({ arah: "kosong", lama: { nilai: 9800 }, baru: { nilai: null, waktu: null } });
    expect(diminta.sort()).toEqual(Object.values(URL_PERUBAHAN).flatMap((u) => [u.bawaan, u.live]).sort());
  });

  it("URL bawaan menunjuk berkas di public/data dan URL live ke cabang data", () => {
    for (const u of Object.values(URL_PERUBAHAN)) {
      expect(u.bawaan).toMatch(/^\/data\/\w+\.json$/);
      expect(u.live).toContain("/eye-of-garuda/data/");
    }
    expect(URL_PERUBAHAN.ships.live).toBe(URL_SNAPSHOT_RAW);
    expect(URL_PERUBAHAN.satellites.live).toBe(URL_KATALOG_RAW);
  });
});

describe("perubahanCsv", () => {
  it("satu baris per sumber, header ikut bahasa, sel kosong untuk yang tidak terbaca", () => {
    const baris = [
      bandingkanSumber("ships", h(0, "2026-11-12T00:00:00Z"), h(1212, "2026-12-09T05:00:00Z")),
      bandingkanSumber("sipri", h(9858, "2026-12-01"), h(null)),
    ];
    const id = perubahanCsv(baris, "id").split("\n");
    expect(id[0]).toBe("sumber,versi_bawaan,live,selisih,tanggal_bawaan,tanggal_live");
    expect(id[1]).toBe("Kapal AIS di snapshot,0,1212,1212,2026-11-12T00:00:00Z,2026-12-09T05:00:00Z");
    expect(id[2]).toBe('"Impor senjata SIPRI (total TIV, juta USD)",9858,,,2026-12-01,');
    expect(id[3]).toBe("");
    const en = perubahanCsv(baris, "en");
    expect(en.startsWith("source,bundled,live,delta,bundled_date,live_date\n")).toBe(true);
    expect(en).toContain("AIS ships in snapshot,0,1212,1212,");
    expect(NAMA_BERKAS_PERUBAHAN).toBe("perubahan_data.csv");
  });
});
