import { describe, expect, it } from "vitest";
import { bacaData } from "./bantu";
import { bandingkanMetrik, bandingkanNegara, cariNegara, csvBanding, daftarNegara, labelMetrik, METRIK_BANDING, NEGARA_ACUAN, nilaiMetrik, pasanganBawaan, teksBanding, teksNilai, /* tahap:2 */ teksRasio } from "@/lib/banding";
import { GLOSARIUM } from "@/lib/glosarium";
import { jawabFaq } from "@/lib/pengetahuan";
import { TIPS } from "@/lib/tips";
import type { BarisKawasan } from "@/lib/tabelData";

const DATA: BarisKawasan[] = [
  { negara: "Indonesia", usd_miliar: 10.6, persen_pdb: 0.8, personel_ribu: 400 },
  { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8, personel_ribu: 51 },
  { negara: "Malaysia", usd_miliar: 4, persen_pdb: 1 },
  { negara: "Nol", usd_miliar: 0, persen_pdb: 0, personel_ribu: 10 },
];

describe("nilaiMetrik", () => {
  it("membaca empat metrik, belanja per personel dihitung", () => {
    const id = DATA[0];
    expect(nilaiMetrik(id, "usd")).toBe(10.6);
    expect(nilaiMetrik(id, "pdb")).toBe(0.8);
    expect(nilaiMetrik(id, "personel")).toBe(400);
    expect(nilaiMetrik(id, "per_personel")).toBeCloseTo(26.5);
  });

  it("kosong atau bukan angka -> null", () => {
    expect(nilaiMetrik(DATA[2], "personel")).toBeNull();
    expect(nilaiMetrik(DATA[2], "per_personel")).toBeNull();
    expect(nilaiMetrik({ negara: "X", usd_miliar: NaN, persen_pdb: 1 }, "usd")).toBeNull();
  });
});

describe("bandingkanMetrik", () => {
  it("rasio = negara kedua dibagi pertama, dan siapa yang unggul", () => {
    const usd = bandingkanMetrik("usd", DATA[0], DATA[1]);
    expect(usd).toEqual({ metrik: "usd", a: 10.6, b: 14.9, rasio: 14.9 / 10.6, unggul: "b" });
    expect(bandingkanMetrik("personel", DATA[0], DATA[1]).unggul).toBe("a");
    expect(bandingkanMetrik("personel", DATA[0], DATA[1]).rasio).toBeCloseTo(0.1275);
  });

  it("nilai kosong -> rasio dan unggul null; pembagi nol -> rasio null tapi unggul tetap", () => {
    expect(bandingkanMetrik("per_personel", DATA[0], DATA[2])).toEqual({ metrik: "per_personel", a: 26.5, b: null, rasio: null, unggul: null });
    expect(bandingkanMetrik("usd", DATA[3], DATA[0])).toEqual({ metrik: "usd", a: 0, b: 10.6, rasio: null, unggul: "b" });
  });

  it("nilai sama -> unggul sama dan rasio 1", () => {
    expect(bandingkanMetrik("pdb", DATA[2], DATA[2])).toEqual({ metrik: "pdb", a: 1, b: 1, rasio: 1, unggul: "sama" });
  });
});

describe("bandingkanNegara", () => {
  it("mencari nama tanpa peka huruf besar dan spasi, satu baris per metrik dalam urutan tetap", () => {
    expect(cariNegara(DATA, "  singapura ")?.negara).toBe("Singapura");
    const hasil = bandingkanNegara(DATA, "indonesia", "Singapura");
    expect(hasil?.a.negara).toBe("Indonesia");
    expect(hasil?.b.negara).toBe("Singapura");
    expect(hasil?.baris.map((b) => b.metrik)).toEqual([...METRIK_BANDING]);
    expect(hasil?.baris.map((b) => b.unggul)).toEqual(["b", "b", "a", "b"]);
  });

  it("negara yang tidak ada -> null", () => {
    expect(bandingkanNegara(DATA, "Indonesia", "Atlantis")).toBeNull();
    expect(bandingkanNegara([], "Indonesia", "Singapura")).toBeNull();
  });
});

describe("pasanganBawaan dan daftarNegara", () => {
  it("Indonesia melawan negara lain dengan belanja terbesar", () => {
    expect(NEGARA_ACUAN).toBe("Indonesia");
    expect(pasanganBawaan(DATA)).toEqual(["Indonesia", "Singapura"]);
  });

  it("tanpa Indonesia: negara pertama melawan yang terbesar; satu negara melawan dirinya; kosong -> null", () => {
    expect(pasanganBawaan(DATA.slice(1))).toEqual(["Singapura", "Malaysia"]);
    expect(pasanganBawaan([DATA[2]])).toEqual(["Malaysia", "Malaysia"]);
    expect(pasanganBawaan([])).toBeNull();
  });

  it("daftar negara urut abjad tanpa duplikat", () => {
    expect(daftarNegara([...DATA, DATA[0]])).toEqual(["Indonesia", "Malaysia", "Nol", "Singapura"]);
  });
});

describe("data kawasan asli", () => {
  const tabel = bacaData<{ anggaran_kawasan: BarisKawasan[] }>("tabel.json").anggaran_kawasan;

  it("pasangan bawaan ada dan semua metrik Indonesia terisi", () => {
    const [a, b] = pasanganBawaan(tabel)!;
    expect(a).toBe("Indonesia");
    expect(b).not.toBe("Indonesia");
    const hasil = bandingkanNegara(tabel, a, b)!;
    for (const baris of hasil.baris) expect(baris.a, baris.metrik).not.toBeNull();
  });
});

describe("teks perbandingan dua bahasa", () => {
  const hasil = bandingkanNegara(DATA, "Indonesia", "Singapura")!;

  it("label metrik ikut bahasa", () => {
    expect(labelMetrik("usd", "id")).toBe("Belanja militer (USD miliar)");
    expect(labelMetrik("per_personel", "en")).toBe("Spending per personnel (USD thousand)");
  });

  it("nilai dan rasio ikut bahasa, strip untuk yang kosong", () => {
    expect(teksNilai(10.6, "usd", "id")).toBe("10,6");
    expect(teksNilai(10.6, "usd", "en")).toBe("10.6");
    expect(teksNilai(26.5, "per_personel", "id")).toBe("27");
    expect(teksNilai(null, "usd", "id")).toBe("–");
    expect(teksRasio(14.9 / 10.6, "id")).toBe("1,4×");
    expect(teksRasio(14.9 / 10.6, "en")).toBe("1.4×");
    expect(teksRasio(12.34, "en")).toBe("12×");
    expect(teksRasio(null, "en")).toBe("–");
  });

  it("satu kalimat ringkas menyebut kedua negara, belanja, rasio, PDB, dan per personel", () => {
    expect(teksBanding(hasil, "id")).toBe(
      "Singapura dibanding Indonesia: belanja 14,9 vs 10,6 USD miliar (1,4×), 2,8% vs 0,8% PDB, 292 vs 27 ribu USD per personel.",
    );
    expect(teksBanding(hasil, "en")).toBe(
      "Singapura vs Indonesia: spending 14.9 vs 10.6 USD billion (1.4×), 2.8% vs 0.8% of GDP, 292 vs 27 USD thousand per personnel.",
    );
    const kosong = bandingkanNegara(DATA, "Indonesia", "Malaysia")!;
    expect(teksBanding(kosong, "en")).toContain("– vs 27 USD thousand per personnel");
    expect(teksBanding(kosong, "en")).not.toMatch(/[{}]/);
  });
});

describe("csvBanding", () => {
  it("satu baris per metrik, kolom kedua negara, rasio dua desimal, kosong untuk yang tidak ada", () => {
    const { nama, isi } = csvBanding(bandingkanNegara(DATA, "Indonesia", "Malaysia")!, "id");
    expect(nama).toBe("banding_indonesia_vs_malaysia.csv");
    const baris = isi.replace(/^﻿/, "").trimEnd().split("\n");
    expect(baris).toEqual([
      "metrik,Indonesia,Malaysia,rasio",
      "Belanja militer (USD miliar),10.6,4,0.38",
      "Belanja per PDB (%),0.8,1,1.25",
      "Personel aktif (ribu),400,,",
      "Belanja per personel (ribu USD),26.5,,",
    ]);
  });

  it("label ikut bahasa dan nama berkas aman dari spasi", () => {
    const { nama, isi } = csvBanding(bandingkanNegara([...DATA, { negara: "Papua Nugini", usd_miliar: 0.1, persen_pdb: 0.3, personel_ribu: 4 }], "Papua Nugini", "Indonesia")!, "en");
    expect(nama).toBe("banding_papua-nugini_vs_indonesia.csv");
    expect(isi).toContain("Military spending (USD billion),0.1,10.6,106");
  });
});

describe("Garuda AI menjawab perbandingan negara", () => {
  it("pertanyaan bandingkan/compare diarahkan ke bagian Bandingkan dua negara", () => {
    expect(jawabFaq("bandingkan indonesia dengan singapura", "id")?.teks).toContain("Bandingkan dua negara");
    expect(jawabFaq("how does indonesia compare to australia?", "en")?.teks).toContain("Compare two countries");
    expect(jawabFaq("indonesia vs malaysia military spending", "en")?.teks).toContain("Compare two countries");
  });
});

describe("istilah dan tip perbandingan", () => {
  it("glosarium punya Rasio dan tip harian punya banding yang membuka panel data", () => {
    const rasio = GLOSARIUM.find((e) => e.kunci === "rasio")!;
    expect(rasio.istilah).toEqual({ id: "Rasio", en: "Ratio" });
    expect(rasio.arti.id).toContain("Bandingkan dua negara");
    const tip = TIPS.find((t) => t.kunci === "banding")!;
    expect(tip.tombol).toBe("D");
    expect(tip.aksi).toEqual({ panel: "data" });
    expect(tip.teks.en).toContain("compare two countries");
  });
});
