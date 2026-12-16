import { describe, expect, it } from "vitest";
import { GLOSARIUM, istilahUntukLapisan, jawabIstilah } from "@/lib/glosarium";
import { terjemah } from "@/lib/i18n";
import { jawabFaq } from "@/lib/pengetahuan";
import {
  MAKS_PILIHAN,
  SUMBER_BAWAAN,
  SUMBER_SARING,
  cocok,
  csvSaring,
  jenisProperti,
  keterangan,
  kolomSaring,
  pilihan,
  rentang,
  syaratAktif,
  teksRingkasan,
  terapkan,
  type KoleksiSaring,
  type Syarat,
} from "@/lib/saring";
import { TIPS } from "@/lib/tips";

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

describe("keterangan, ringkasan, dan CSV", () => {
  const rentangS: Syarat = { properti: "jumlah", jenis: "angka", bawah: 2, atas: 6.5 };
  const satu: Syarat = { properti: "matra", jenis: "kategori", nilai: ["AL"] };
  const banyak: Syarat = { properti: "matra", jenis: "kategori", nilai: ["AD", "AL"] };
  const teks: Syarat = { properti: "nama", jenis: "teks", potongan: " lanud " };

  it("keterangan satu syarat mengikuti bahasa dan format angka", () => {
    expect(keterangan(rentangS, "id")).toBe("jumlah antara 2 dan 6,50");
    expect(keterangan(rentangS, "en")).toBe("jumlah between 2 and 6.50");
    expect(keterangan({ ...rentangS, atas: 2 }, "id")).toBe("jumlah = 2");
    expect(keterangan(satu, "id")).toBe("matra = AL");
    expect(keterangan(banyak, "id")).toBe("matra salah satu dari AD, AL");
    expect(keterangan(banyak, "en")).toBe("matra is one of AD, AL");
    expect(keterangan(teks, "id")).toBe("nama mengandung “lanud”");
    expect(keterangan(teks, "en")).toBe("nama contains “lanud”");
  });

  it("ringkasan: belum ada syarat, sebagian lolos, tidak ada yang lolos", () => {
    expect(teksRingkasan(914, 914, [], "id")).toBe("Belum ada syarat; semua 914 titik tampil.");
    expect(teksRingkasan(1234, 1234, [{ properti: "x", jenis: "teks", potongan: "" }], "en")).toBe("No conditions yet; all 1,234 points shown.");
    expect(teksRingkasan(914, 123, [satu, teks], "id")).toBe("123 dari 914 titik (13,5%) lolos 2 syarat: matra = AL; nama mengandung “lanud”.");
    expect(teksRingkasan(914, 123, [satu], "en")).toBe("123 of 914 points (13.5%) pass 1 condition(s): matra = AL.");
    expect(teksRingkasan(914, 0, [satu], "id")).toBe("Tidak ada titik yang lolos 1 syarat: matra = AL.");
    expect(teksRingkasan(0, 0, [satu], "en")).toBe("No point passes 1 condition(s): matra = AL.");
  });

  it("CSV memuat semua properti sebagai teks, nama berkas menyebut lapisan dan jumlah syarat aktif", () => {
    const hasil = terapkan(MARKAS, [satu]);
    expect(kolomSaring(MARKAS.features!)).toEqual(["id", "nama", "matra", "provinsi", "peringkat", "url"]);
    const { nama, isi } = csvSaring(hasil, SUMBER_BAWAAN, [satu, { properti: "nama", jenis: "teks", potongan: "" }]);
    expect(nama).toBe("saring_tni_1syarat.csv");
    expect(isi.split("\n").slice(0, 2)).toEqual(["﻿id,nama,matra,provinsi,peringkat", "tni-3,Lanál Batam,AL,Kepulauan Riau,3"]);
    expect(csvSaring([], SUMBER_SARING[2], []).nama).toBe("saring_bandara_semua.csv");
    expect(csvSaring([], SUMBER_SARING[2], []).isi).toBe("﻿\n");
  });
});

describe("Garuda AI menjawab soal penyaring lapisan", () => {
  it("menunjuk ke bagian Penyaring lapisan di panel data", () => {
    expect(jawabFaq("tampilkan hanya yang di Jawa Timur", "id")?.teks).toContain("Penyaring lapisan");
    expect(jawabFaq("cara menyaring titik di peta", "id")?.teks).toContain("Penyaring lapisan");
    expect(jawabFaq("how do I filter points by property?", "en")?.teks).toContain("Layer filter");
    expect(jawabFaq("show only the military ones", "en")?.teks).toContain("Layer filter");
    expect(jawabFaq("provinsi mana yang paling banyak markasnya?", "id")?.teks).toContain("Klasemen lapisan");
  });
});

describe("glosarium", () => {
  it("punya Penyaring yang merujuk ke bagian baru dan lapisan pelabuhan", () => {
    const e = GLOSARIUM.find((x) => x.kunci === "penyaring")!;
    expect(e.lapisan).toBe("pelabuhan");
    expect(e.arti.id).toContain("Penyaring lapisan");
    expect(e.arti.en).toContain("Layer filter");
    expect(jawabIstilah("apa itu penyaring", "id")?.lapisan).toBe("pelabuhan");
    expect(jawabIstilah("what is a filter", "en")?.teks).toContain("Layer filter");
    expect(istilahUntukLapisan("pelabuhan", "id").map((x) => x.kunci)).toContain("penyaring");
    expect(istilahUntukLapisan("bandara", "id")).toEqual([]);
  });
});

describe("tip harian", () => {
  it("ada tip penyaring yang membuka panel data", () => {
    const tip = TIPS.find((t) => t.kunci === "penyaring")!;
    expect(tip.tombol).toBe("D");
    expect(tip.aksi).toEqual({ panel: "data" });
    expect(tip.teks.id).toContain("Penyaring lapisan");
    expect(tip.teks.en).toContain("Layer filter");
  });
});
