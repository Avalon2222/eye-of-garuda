import { describe, expect, it } from "vitest";
import { terjemah } from "@/lib/i18n";
import {
  MAKS_PILIHAN,
  SUMBER_BAWAAN,
  SUMBER_SARING,
  cocok,
  jenisProperti,
  pilihan,
  rentang,
  syaratAktif,
  terapkan,
  type KoleksiSaring,
  type Syarat,
} from "@/lib/saring";

const MARKAS: KoleksiSaring = {
  features: [
    { properties: { id: "tni-1", nama: "Mabes TNI", matra: "Gabungan", provinsi: "DKI Jakarta", peringkat: 1, url: "https://x" } },
    { properties: { id: "tni-2", nama: "Lanud Halim", matra: "AU", provinsi: "DKI Jakarta", peringkat: "2" } },
    { properties: { id: "tni-3", nama: "Lanál Batam", matra: "AL", provinsi: "Kepulauan Riau", peringkat: 3 } },
    { properties: { id: "tni-4", nama: "Kodim 0501", matra: "AD", provinsi: " Jawa Timur ", peringkat: 4 } },
    { properties: { id: "tni-5", nama: "", matra: "AD", provinsi: "", peringkat: "tidak ada" } },
    { properties: null },
  ],
};
const BANDARA: KoleksiSaring = {
  features: Array.from({ length: 40 }, (_, i) => ({ properties: { nama: `Bandara ${i}`, militer: i % 3 === 0, kelas: i % 2 ? "besar" : "kecil" } })),
};

describe("jenis properti ditebak dari isinya", () => {
  it("angka, kategori, teks; pengenal, tautan, dan properti kosong dilewati", () => {
    expect(jenisProperti(MARKAS)).toEqual({ nama: "kategori", matra: "kategori", provinsi: "kategori", peringkat: "angka" });
    expect(jenisProperti(BANDARA)).toEqual({ nama: "teks", militer: "kategori", kelas: "kategori" });
    expect(jenisProperti({ features: [{ properties: { x: "1" } }, { properties: { x: "2" } }, { properties: { x: "a" } }] })).toEqual({ x: "kategori" });
    expect(jenisProperti({})).toEqual({});
    expect(MAKS_PILIHAN).toBe(30);
  });

  it("rentang mengabaikan nilai yang tak terbaca, pilihan dirapikan dan diurutkan tanpa peka huruf besar", () => {
    expect(rentang(MARKAS, "peringkat")).toEqual([1, 4]);
    expect(rentang(MARKAS, "nama")).toBeNull();
    expect(pilihan(MARKAS, "provinsi")).toEqual(["DKI Jakarta", "Jawa Timur", "Kepulauan Riau"]);
    expect(pilihan(BANDARA, "militer")).toEqual(["false", "true"]);
    expect(pilihan({ features: [{ properties: { p: "b" } }, { properties: { p: "A" } }, { properties: { p: "a" } }] }, "p")).toEqual(["a", "A", "b"]);
  });
});

describe("syarat dan penerapannya", () => {
  const fitur = MARKAS.features!;
  it("rentang angka: teks berangka ikut, kosong dan bukan angka tidak lolos", () => {
    const s: Syarat = { properti: "peringkat", jenis: "angka", bawah: 2, atas: 3 };
    expect(fitur.map((f) => cocok(f, s))).toEqual([false, true, true, false, false, false]);
  });

  it("kategori: nilai dirapikan dulu; teks: tanpa peka huruf besar dan aksen", () => {
    expect(fitur.map((f) => cocok(f, { properti: "provinsi", jenis: "kategori", nilai: ["Jawa Timur"] }))).toEqual([false, false, false, true, false, false]);
    expect(fitur.map((f) => cocok(f, { properti: "nama", jenis: "teks", potongan: "LANAL" }))).toEqual([false, false, true, false, false, false]);
    expect(fitur.map((f) => cocok(f, { properti: "peringkat", jenis: "teks", potongan: "3" }))).toEqual([false, false, true, false, false, false]);
  });

  it("syarat kosong tidak menyaring; semua syarat aktif digabung dengan DAN", () => {
    const kosong: Syarat[] = [{ properti: "provinsi", jenis: "kategori", nilai: [] }, { properti: "nama", jenis: "teks", potongan: "  " }];
    expect(syaratAktif(kosong)).toEqual([]);
    expect(terapkan(MARKAS, kosong)).toHaveLength(6);
    const hasil = terapkan(MARKAS, [...kosong, { properti: "provinsi", jenis: "kategori", nilai: ["DKI Jakarta"] }, { properti: "peringkat", jenis: "angka", bawah: 2, atas: 9 }]);
    expect(hasil.map((f) => f.properties?.nama)).toEqual(["Lanud Halim"]);
    expect(terapkan({}, [])).toEqual([]);
  });

  it("daftar lapisan yang bisa disaring punya label dua bahasa dan berkas GeoJSON", () => {
    expect(SUMBER_BAWAAN.kunci).toBe("tni");
    expect(new Set(SUMBER_SARING.map((s) => s.kunci)).size).toBe(SUMBER_SARING.length);
    for (const s of SUMBER_SARING) {
      expect(s.berkas).toMatch(/\.geojson$/);
      expect(terjemah("id", s.label)).not.toBe(terjemah("en", s.label));
      expect(s.tampil.length).toBeGreaterThanOrEqual(2);
    }
  });
});
