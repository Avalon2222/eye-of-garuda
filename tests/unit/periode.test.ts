import { describe, expect, it } from "vitest";
import { bacaData } from "./bantu";
import type { DataSipri } from "@/lib/analisis";
import { GLOSARIUM } from "@/lib/glosarium";
import { terjemah } from "@/lib/i18n";
import { jawabFaq } from "@/lib/pengetahuan";
import { bandingkanPeriode, barisTampil, csvPeriode, hitungArah, jumlahRentang, labelRentang, MAKS_BARIS, namaPemasok, pemisahBawaan, persenPerubahan, rentangDariPemisah, tahunTersedia, teksPeriode, teksPersen, teksSelisih } from "@/lib/periode";
import { TIPS } from "@/lib/tips";

const TAHUN = [2020, 2021, 2022, 2023];
const DATA: DataSipri = {
  tujuan: { nama: "Jakarta", lat: -6.2, lon: 106.8 },
  periode: "2020–2023",
  tahun: TAHUN,
  satuan: "juta TIV",
  total_tiv_juta: 400,
  total_per_tahun: [100, 50, 150, 100],
  catatan: "",
  pemasok: [
    { negara: "Korea Selatan", negara_en: "South Korea", lat: 37.5, lon: 127, tiv_juta: 180, persen: 45, seri: [60, 20, 60, 40], contoh: "", sumber: "", url: "" },
    { negara: "Prancis", negara_en: "France", lat: 48.9, lon: 2.3, tiv_juta: 120, persen: 30, seri: [0, 0, 70, 50], contoh: "", sumber: "", url: "" },
    { negara: "Amerika Serikat", negara_en: "United States", lat: 38.9, lon: -77, tiv_juta: 70, persen: 17.5, seri: [40, 30, 0, 0], contoh: "", sumber: "", url: "" },
    { negara: "Tanpa deret", lat: 0, lon: 0, tiv_juta: 30, persen: 7.5, contoh: "", sumber: "", url: "" },
  ],
};
const A = { awal: 2020, akhir: 2021 };
const B = { awal: 2022, akhir: 2023 };

describe("tahun dan rentang", () => {
  it("tahunTersedia urut, unik, dan kosong untuk data lama tanpa deret", () => {
    expect(tahunTersedia({ tahun: [2022, 2020, 2021, 2021] })).toEqual([2020, 2021, 2022]);
    expect(tahunTersedia({})).toEqual([]);
  });

  it("pemisah bawaan membagi deret dua paruh, 26 tahun SIPRI jatuh di 2013", () => {
    expect(pemisahBawaan(TAHUN)).toBe(2022);
    expect(pemisahBawaan([2000, 2001, 2002])).toBe(2002);
    expect(pemisahBawaan(Array.from({ length: 26 }, (_, i) => 2000 + i))).toBe(2013);
    expect(pemisahBawaan([2020])).toBeNull();
  });

  it("rentang dari pemisah: A sebelum, B dari pemisah sampai akhir; pemisah di tepi atau asing ditolak", () => {
    expect(rentangDariPemisah(TAHUN, 2022)).toEqual([A, B]);
    expect(rentangDariPemisah(TAHUN, 2023)).toEqual([{ awal: 2020, akhir: 2022 }, { awal: 2023, akhir: 2023 }]);
    expect(rentangDariPemisah(TAHUN, 2020)).toBeNull();
    expect(rentangDariPemisah(TAHUN, 1999)).toBeNull();
    expect(rentangDariPemisah([2020], 2020)).toBeNull();
  });

  it("label rentang dan jumlah deret di dalam rentang (nilai rusak dihitung 0)", () => {
    expect(labelRentang(A)).toBe("2020–2021");
    expect(labelRentang({ awal: 2023, akhir: 2023 })).toBe("2023");
    expect(jumlahRentang([60, 20, 60, 40], TAHUN, A)).toBe(80);
    expect(jumlahRentang([60, NaN, 60, 40], TAHUN, B)).toBe(100);
    expect(jumlahRentang([60, 20], TAHUN, B)).toBe(0);
    expect(jumlahRentang(undefined, TAHUN, A)).toBe(0);
  });

  it("persen perubahan relatif A, null kalau A nol", () => {
    expect(persenPerubahan(80, 100)).toBe(25);
    expect(persenPerubahan(100, 80)).toBe(-20);
    expect(persenPerubahan(0, 10)).toBeNull();
  });
});

describe("bandingkanPeriode", () => {
  it("total dari total_per_tahun, satu baris per pemasok berderet urut periode B, pangsa dan perubahan", () => {
    const h = bandingkanPeriode(DATA, A, B)!;
    expect([h.totalA, h.totalB, h.selisih, h.persen]).toEqual([150, 250, 100, (100 / 150) * 100]);
    expect(h.baris.map((r) => r.negara)).toEqual(["Prancis", "Korea Selatan", "Amerika Serikat"]);
    const kor = h.baris[1];
    expect([kor.a, kor.b, kor.selisih, kor.persen]).toEqual([80, 100, 20, 25]);
    expect(kor.pangsaA).toBeCloseTo((80 / 150) * 100);
    expect(kor.pangsaB).toBe(40);
    const as = h.baris[2];
    expect([as.a, as.b, as.selisih, as.persen]).toEqual([70, 0, -70, -100]);
    expect(h.baris[0].persen).toBeNull();
    expect(hitungArah(h)).toEqual({ naik: 2, turun: 1, tetap: 0 });
  });

  it("tanpa total_per_tahun, total = jumlah seri pemasok; pangsa null kalau total nol", () => {
    const d: DataSipri = { ...DATA, total_per_tahun: undefined, pemasok: DATA.pemasok.slice(0, 1) };
    const h = bandingkanPeriode(d, A, B)!;
    expect([h.totalA, h.totalB]).toEqual([80, 100]);
    const kosong = bandingkanPeriode({ ...d, pemasok: [{ ...d.pemasok[0], seri: [0, 0, 0, 0] }] }, A, B)!;
    expect(kosong.baris[0].pangsaA).toBeNull();
    expect(kosong.persen).toBeNull();
  });

  it("rentang di luar deret, terbalik, atau data tanpa tahun -> null", () => {
    expect(bandingkanPeriode(DATA, { awal: 2019, akhir: 2021 }, B)).toBeNull();
    expect(bandingkanPeriode(DATA, { awal: 2021, akhir: 2020 }, B)).toBeNull();
    expect(bandingkanPeriode({ ...DATA, tahun: undefined }, A, B)).toBeNull();
  });

  it("barisTampil melipat pemasok di luar MAKS_BARIS menjadi satu baris lainnya", () => {
    const banyak: DataSipri = {
      ...DATA,
      total_per_tahun: undefined,
      pemasok: Array.from({ length: MAKS_BARIS + 3 }, (_, i) => ({ ...DATA.pemasok[0], negara: `N${i}`, negara_en: `N${i}`, seri: [1, 1, i, 1] })),
    };
    const h = bandingkanPeriode(banyak, A, B)!;
    const tampil = barisTampil(h, "id");
    expect(tampil).toHaveLength(MAKS_BARIS + 1);
    expect(tampil[MAKS_BARIS].negara).toBe(terjemah("id", "period_others", { n: 3 }));
    expect(tampil[MAKS_BARIS].a).toBe(6);
    expect(barisTampil(bandingkanPeriode(DATA, A, B)!, "id")).toHaveLength(3);
  });
});

describe("teks dan CSV", () => {
  it("persen dan selisih bertanda ikut bahasa, pembagi nol jadi garis", () => {
    expect(teksPersen(25.4, "id")).toBe("+25%");
    expect(teksPersen(-1234.6, "id")).toBe("−1.235%");
    expect(teksPersen(-1234.6, "en")).toBe("−1,235%");
    expect(teksPersen(0.2, "id")).toBe("0%");
    expect(teksPersen(null, "id")).toBe("—");
    expect(teksSelisih(1200, "id")).toBe("+1.200");
    expect(teksSelisih(-56, "en")).toBe("−56");
    expect(teksSelisih(0.3, "id")).toBe("0");
  });

  it("nama pemasok ikut bahasa dan ringkasan menyebut kedua periode", () => {
    const h = bandingkanPeriode(DATA, A, B)!;
    expect(namaPemasok(h.baris[1], "en")).toBe("South Korea");
    expect(namaPemasok(h.baris[1], "id")).toBe("Korea Selatan");
    expect(teksPeriode(h, "id")).toBe("Periode 2022–2023 dibanding 2020–2021: total 250 vs 150 juta TIV (+67%); 2 pemasok naik, 1 turun.");
    expect(teksPeriode(h, "en")).toContain("Period 2022–2023 vs 2020–2021");
  });

  it("CSV: baris total di atas, semua pemasok, tajuk memuat rentang tahun, pangsa dua desimal", () => {
    const { nama, isi } = csvPeriode(bandingkanPeriode(DATA, A, B)!, "en");
    expect(nama).toBe("sipri_periode_2020-2021_vs_2022-2023.csv");
    const baris = isi.replace(/^﻿/, "").trim().split("\n");
    expect(baris[0]).toBe("pemasok,tiv_2020_2021,tiv_2022_2023,pangsa_a,pangsa_b,selisih,perubahan_persen");
    expect(baris[1]).toBe("Total,150,250,100,100,100,66.67");
    expect(baris[2]).toBe("France,0,120,0,48,120,");
    expect(baris[3]).toBe("South Korea,80,100,53.33,40,20,25");
    expect(baris).toHaveLength(5);
  });
});

describe("data SIPRI asli", () => {
  it("pembagian bawaan 2000–2012 vs 2013–2025 punya total dan pemasok yang masuk akal", () => {
    const d = bacaData<DataSipri>("sipri.json");
    const tahun = tahunTersedia(d);
    expect(tahun[0]).toBe(2000);
    const [a, b] = rentangDariPemisah(tahun, pemisahBawaan(tahun)!)!;
    expect([a.awal, a.akhir, b.awal]).toEqual([2000, 2012, 2013]);
    const h = bandingkanPeriode(d, a, b)!;
    expect(h.totalA + h.totalB).toBe(d.total_per_tahun!.reduce((s, v) => s + v, 0));
    expect(h.totalB).toBeGreaterThan(h.totalA);
    expect(h.baris.length).toBeGreaterThanOrEqual(5);
    for (const r of h.baris) expect(r.a + r.b).toBeGreaterThanOrEqual(0);
    expect(h.baris.map((r) => r.b)).toEqual([...h.baris.map((r) => r.b)].sort((x, y) => y - x));
  });
});

describe("Garuda AI tahu soal perbandingan periode", () => {
  it("pertanyaan dua periode / before and after mengarah ke bagian baru di panel data", () => {
    expect(jawabFaq("bandingkan dua periode impor senjata", "id")?.teks).toContain("Bandingkan dua periode");
    expect(jawabFaq("impor senjata naik atau turun sejak 2013?", "id")?.teks).toContain("Bandingkan dua periode");
    expect(jawabFaq("arms imports before and after 2013", "en")?.teks).toContain("Compare two arms-import periods");
    expect(jawabFaq("which suppliers rose or fell?", "en")?.teks).toContain("Compare two arms-import periods");
    expect(jawabFaq("bandingkan indonesia dengan singapura", "id")?.teks).toContain("Bandingkan dua negara");
  });
});

describe("istilah dan tip perbandingan periode", () => {
  it("glosarium punya Pangsa yang merujuk ke bagian baru", () => {
    const pangsa = GLOSARIUM.find((e) => e.kunci === "pangsa")!;
    expect(pangsa.istilah).toEqual({ id: "Pangsa", en: "Share" });
    expect(pangsa.arti.id).toContain("Bandingkan dua periode");
    expect(pangsa.lapisan).toBe("sipri");
  });

  it("tip harian periode membuka panel data dan menyebut tombol D", () => {
    const tip = TIPS.find((t) => t.kunci === "periode")!;
    expect(tip.tombol).toBe("D");
    expect(tip.aksi).toEqual({ panel: "data" });
    expect(tip.teks.en).toContain("two periods");
  });
});
