import { describe, expect, it } from "vitest";
import { terjemah } from "@/lib/i18n";
import { jumlahDesimal, kamusCsv, kamusMarkdown, kamusSemua, kamusTabel, namaKolom, ringkasKamus, ringkasKolom, tebakJenis, teksKamus, teksRentang, teksRingkasan, terisi, type Baris, type KunciTabel } from "@/lib/kamusData";
import { bacaData } from "./bantu";

const KAWASAN: Baris[] = [
  { negara: "Indonesia", usd_miliar: 10.6, persen_pdb: 0.8, personel_ribu: 400, keyakinan: "sedang", mulai: "2024-01-01" },
  { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8, personel_ribu: 51, keyakinan: "tinggi", mulai: "2024-01-01" },
  { negara: "Malaysia", usd_miliar: 4, persen_pdb: 1, personel_ribu: null, keyakinan: "sedang", mulai: "2023-12-31" },
  { negara: "Vietnam", usd_miliar: 7.3, persen_pdb: 1.7, personel_ribu: "", keyakinan: "sedang", catatan: "perkiraan | 2023" },
];

describe("menebak jenis kolom", () => {
  it.each<[unknown[], string]>([
    [[1, 2, 3], "angka"],
    [[1.5, null, 2], "angka"],
    [[true, false], "boolean"],
    [["ya", "Tidak", "YA", null], "boolean"],
    [["2026-01-05", "2026-02-10T13:00:00+07:00", "2025-12-31 08:30"], "tanggal"],
    [["2026-01-05", "kemarin"], "teks"],
    [["Jawa", "Jawa", "Sumatra", "Jawa", "Sumatra", "Bali"], "kategori"],
    [["a", "b", "c", "d"], "teks"],
    [[null, undefined, "", "  ", Number.NaN], "kosong"],
    [[], "kosong"],
    [[1, "2"], "teks"],
  ])("%j -> %s", (nilai, jenis) => {
    expect(tebakJenis(nilai)).toBe(jenis);
  });

  it("kategori butuh nilai yang berulang dan tidak lebih dari 20 nilai unik", () => {
    expect(tebakJenis(Array.from({ length: 200 }, (_, i) => `k${i % 25}`))).toBe("teks");
    expect(tebakJenis(Array.from({ length: 200 }, (_, i) => `k${i % 20}`))).toBe("kategori");
    expect(tebakJenis(["a", "b", "c"])).toBe("teks");
  });

  it("terisi menolak null, teks kosong, dan NaN tetapi menerima 0 dan false", () => {
    expect([null, undefined, "", "  ", Number.NaN].map(terisi)).toEqual([false, false, false, false, false]);
    expect([0, false, "0", "x", {}].map(terisi)).toEqual([true, true, true, true, true]);
  });
});

describe("ringkasan kolom", () => {
  it("kolom angka mencatat rentang, contoh unik, dan baris kosong", () => {
    const k = ringkasKolom("personel_ribu", KAWASAN.map((b) => b.personel_ribu));
    expect(k).toMatchObject({ jenis: "angka", terisi: 2, kosong: 2, unik: 2, minimum: 51, maksimum: 400, contoh: ["400", "51"] });
    const desimal = ringkasKolom("usd", [10.6, 14.9, 10.6, 4]);
    expect(desimal).toMatchObject({ unik: 3, minimum: 4, maksimum: 14.9, contoh: ["10.6", "14.9", "4"] });
  });

  it("kolom kategori memilih nilai paling sering, kolom tanggal memakai urutan ISO", () => {
    const kategori = ringkasKolom("keyakinan", KAWASAN.map((b) => b.keyakinan));
    expect(kategori).toMatchObject({ jenis: "kategori", terisi: 4, unik: 2, minimum: null, maksimum: null, contoh: ["sedang", "tinggi"] });
    const tanggal = ringkasKolom("mulai", KAWASAN.map((b) => b.mulai));
    expect(tanggal).toMatchObject({ jenis: "tanggal", terisi: 3, kosong: 1, unik: 2, minimum: "2023-12-31", maksimum: "2024-01-01" });
  });

  it("contoh panjang dipotong ke 40 karakter dan spasi dipadatkan", () => {
    const k = ringkasKolom("catatan", ["x".repeat(100), "a  b\n c", "pendek", "pendek"]);
    expect(k.jenis).toBe("teks");
    expect(k.contoh).toEqual([`${"x".repeat(39)}…`, "a b c", "pendek"]);
    expect(k.contoh[0]).toHaveLength(40);
  });

  it("kolom kosong tidak punya rentang maupun contoh", () => {
    expect(ringkasKolom("kosong", [null, "", undefined])).toEqual({ nama: "kosong", jenis: "kosong", terisi: 0, kosong: 3, unik: 0, minimum: null, maksimum: null, contoh: [] });
  });

  it("rentang ditulis dengan pemisah ribuan bahasa aktif, atau satu angka kalau min = maks", () => {
    const k = ringkasKolom("jumlah", [1200, 103, 1200]);
    expect(teksRentang(k, "id")).toBe("103 – 1.200");
    expect(teksRentang(k, "en")).toBe("103 – 1,200");
    expect(teksRentang(ringkasKolom("sama", [7, 7]), "id")).toBe("7");
    expect(teksRentang(ringkasKolom("teks", ["a", "b"]), "id")).toBe("–");
    expect(teksRentang(ringkasKolom("pdb", [0.8, 2.75]), "id")).toBe("0,8 – 2,75");
    expect(teksRentang(ringkasKolom("pecahan", [0.123456, 1000.5]), "en")).toBe("0.12 – 1,000.5");
    expect([7, 10.6, 2.75, 0.123456].map(jumlahDesimal)).toEqual([0, 1, 2, 2]);
  });
});

describe("kamus tabel", () => {
  it("nama kolom mengikuti urutan pertama muncul, termasuk kolom yang hanya ada di sebagian baris", () => {
    expect(namaKolom(KAWASAN)).toEqual(["negara", "usd_miliar", "persen_pdb", "personel_ribu", "keyakinan", "mulai", "catatan"]);
    const k = kamusTabel("anggaran_kawasan", KAWASAN);
    expect(k.baris).toBe(4);
    expect(k.kolom.map((c) => c.jenis)).toEqual(["teks", "angka", "angka", "angka", "kategori", "tanggal", "teks"]);
    expect(k.kolom[6]).toMatchObject({ terisi: 1, kosong: 3 });
  });

  it("kamus semua tabel mengikuti urutan tetap dan melewati tabel yang tidak ada", () => {
    const kamus = kamusSemua({ alutsista: [{ matra: "AD", nama: "Leopard", jumlah: 103 }], anggaran_kawasan: KAWASAN });
    expect(kamus.map((k) => k.kunci)).toEqual(["anggaran_kawasan", "alutsista"]);
    expect(kamusSemua(null)).toEqual([]);
    expect(kamusSemua({})).toEqual([]);
    expect(kamusTabel("alutsista", [])).toEqual({ kunci: "alutsista", baris: 0, kolom: [] });
    expect(ringkasKamus(kamus)).toEqual({ tabel: 2, kolom: 10, baris: 5 });
    expect(teksRingkasan(kamus, "id")).toBe("2 tabel, 10 kolom, 5 baris.");
    expect(teksRingkasan(kamus, "en")).toBe("2 tables, 10 columns, 5 rows.");
  });

  it("teks pembaca layar menyebut tabel, ukuran, dan setiap kolom", () => {
    const teks = teksKamus(kamusTabel("anggaran_kawasan", KAWASAN), "id");
    expect(teks.startsWith("Belanja militer kawasan: 4 baris · 7 kolom. negara (teks): 4 dari 4 baris terisi, 4 nilai unik.")).toBe(true);
    expect(teks).toContain("personel_ribu (angka): 2 dari 4 baris terisi, 2 nilai unik");
    expect(teks.endsWith(".")).toBe(true);
    expect(teksKamus(kamusTabel("anggaran_kawasan", KAWASAN), "en")).toContain("Regional military spending: 4 rows · 7 columns. negara (text): 4 of 4 rows filled, 4 unique values");
  });
});

describe("ekspor kamus", () => {
  const kamus = kamusSemua({ anggaran_kawasan: KAWASAN, alutsista: [{ matra: "AD", nama: "Leopard", jumlah: 103 }] });

  it("Markdown punya judul, satu bagian per tabel, dan tanda | di nilai di-escape", () => {
    const md = kamusMarkdown(kamus, "id");
    expect(md.startsWith(`# Kamus data · Eye of Garuda\n\n${terjemah("id", "dict_note")} 2 tabel, 10 kolom, 5 baris.\n\n## Belanja militer kawasan (\`anggaran_kawasan\`)\n\n4 baris · 7 kolom\n\n| Kolom | Jenis | Terisi | Unik | Rentang | Contoh |\n|---|---|---:|---:|---|---|\n`)).toBe(true);
    expect(md).toContain("| `personel_ribu` | angka | 2 (50%) | 2 | 51 – 400 | 400 · 51 |");
    expect(md).toContain("perkiraan \\| 2023");
    expect(md.match(/^## /gm)).toHaveLength(2);
    expect(md.endsWith("|\n")).toBe(true);
    expect(kamusMarkdown(kamus, "en")).toContain("## Regional military spending (`anggaran_kawasan`)\n\n4 rows · 7 columns\n\n| Column | Type | Filled | Unique | Range | Examples |");
  });

  it("CSV punya satu baris per kolom dengan nama tabel di depan dan keterangan ikut bahasa", () => {
    const csv = kamusCsv(kamus, "en");
    const baris = csv.replace(/^﻿/, "").trimEnd().split("\n");
    expect(baris[0]).toBe("tabel,kolom,jenis,baris,terisi,kosong,unik,min,maks,contoh,keterangan");
    expect(baris).toHaveLength(11);
    expect(baris[4]).toBe("anggaran_kawasan,personel_ribu,angka,4,2,2,2,51,400,400 · 51,personel_ribu (number): 2 of 4 rows filled, 2 unique values".replace("personel_ribu (number): 2 of 4 rows filled, 2 unique values", '"personel_ribu (number): 2 of 4 rows filled, 2 unique values"'));
    expect(baris[10].startsWith("alutsista,jumlah,angka,1,1,0,1,103,103,103,")).toBe(true);
  });
});

describe("data bawaan situs", () => {
  const kamus = kamusSemua(bacaData<Partial<Record<KunciTabel, Baris[]>>>("tabel.json"));

  it("ketiga tabel panel data terbaca dengan kolom yang dipakai komponen", () => {
    expect(kamus.map((k) => k.kunci)).toEqual(["anggaran_indonesia", "anggaran_kawasan", "alutsista"]);
    const anggaran = kamus[0];
    expect(anggaran.kolom.map((k) => k.nama)).toEqual(["tahun", "rp_triliun", "persen_pdb", "keyakinan", "catatan", "sumber"]);
    expect(anggaran.kolom[0]).toMatchObject({ jenis: "angka", kosong: 0 });
    expect(anggaran.kolom[0].minimum).toBeLessThanOrEqual(2015);
    expect(anggaran.kolom[3].jenis).toBe("kategori");
    const kawasan = kamus[1];
    expect(kawasan.kolom.find((k) => k.nama === "negara")).toMatchObject({ jenis: "teks", kosong: 0 });
    expect(kawasan.kolom.find((k) => k.nama === "usd_miliar")?.jenis).toBe("angka");
    expect(kamus[2].kolom.find((k) => k.nama === "matra")?.jenis).toBe("kategori");
    for (const t of kamus) for (const k of t.kolom) expect(k.terisi + k.kosong, `${t.kunci}.${k.nama}`).toBe(t.baris);
  });
});
