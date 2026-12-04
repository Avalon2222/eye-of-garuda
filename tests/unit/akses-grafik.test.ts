import { describe, expect, it } from "vitest";
import { barisTabelAnggaran, deskripsiAnggaran, labelBatangAnggaran, persenBertanda } from "@/lib/aksesGrafik";
import { type TabelData } from "@/lib/laporanData";
import { bacaData } from "./bantu";

const tabel = bacaData<TabelData>("tabel.json");

describe("teks alternatif grafik anggaran", () => {
  it("menyebut rentang tahun, puncak, dan titik terendah", () => {
    const data = [
      { tahun: 2021, rp_triliun: 137.3, keyakinan: "sedang" },
      { tahun: 2020, rp_triliun: 117.9, keyakinan: "sedang" },
      { tahun: 2022, rp_triliun: 133.9, keyakinan: "rendah" },
    ];
    expect(deskripsiAnggaran(data, "id")).toBe(
      "Grafik batang pagu Kemhan 2020–2022 (3 tahun). Tertinggi Rp 137,3 T (2021), terendah Rp 117,9 T (2020). 1 tahun (batang kuning) belum terealisasi.",
    );
    expect(deskripsiAnggaran(data, "en")).toContain("Highest Rp 137.3 T (2021), lowest Rp 117.9 T (2020).");
  });

  it("data kosong atau rusak tidak membuat teks aneh", () => {
    expect(deskripsiAnggaran([], "id")).toBe("Grafik belum berisi data.");
    expect(deskripsiAnggaran([{ tahun: 2020, rp_triliun: Number.NaN }], "en")).toBe("The chart has no data yet.");
  });

  it("data asli menyebut 12 tahun", () => {
    expect(deskripsiAnggaran(tabel.anggaran_indonesia, "id")).toContain("2015–2026 (12 tahun)");
  });
});

describe("label per batang anggaran", () => {
  it("nilai plus perubahan dari tahun sebelumnya", () => {
    expect(labelBatangAnggaran({ tahun: 2021, rp_triliun: 137.3 }, 16.46, "id")).toBe("2021: Rp 137,3 T · +16,5% dari 2020");
    expect(labelBatangAnggaran({ tahun: 2021, rp_triliun: 137.3 }, -2, "en")).toBe("2021: Rp 137.3 T · -2.0% vs 2020");
  });

  it("tanpa tahun sebelumnya hanya nilai", () => {
    expect(labelBatangAnggaran({ tahun: 2015, rp_triliun: 102.3 }, null, "id")).toBe("2015: Rp 102,3 T");
    expect(labelBatangAnggaran({ tahun: 2015, rp_triliun: 102.3 }, undefined, "en")).toBe("2015: Rp 102.3 T");
    expect(labelBatangAnggaran({ tahun: 2015, rp_triliun: 102.3 }, Number.NaN, "en")).toBe("2015: Rp 102.3 T");
  });

  it("persen bertanda", () => {
    expect(persenBertanda(0, "id")).toBe("0,0%");
    expect(persenBertanda(3.25, "en")).toBe("+3.3%");
  });
});

describe("grafik anggaran sebagai tabel", () => {
  it("diurutkan menurut tahun, diformat, dan menandai perkiraan", () => {
    const baris = barisTabelAnggaran(
      [
        { tahun: 2021, rp_triliun: 110, persen_pdb: 0.8, keyakinan: "sedang" },
        { tahun: 2020, rp_triliun: 100, persen_pdb: null, keyakinan: "sedang" },
        { tahun: 2022, rp_triliun: 99, persen_pdb: 0.75, keyakinan: "rendah" },
      ],
      "id",
    );
    expect(baris).toEqual([
      { tahun: 2020, pagu: "Rp 100,0 T", pdb: "–", perubahan: "–", perkiraan: false },
      { tahun: 2021, pagu: "Rp 110,0 T", pdb: "0,8%", perubahan: "+10,0%", perkiraan: false },
      { tahun: 2022, pagu: "Rp 99,0 T", pdb: "0,8%", perubahan: "-10,0%", perkiraan: true },
    ]);
  });

  it("baris rusak dibuang, data asli lengkap 12 tahun", () => {
    expect(barisTabelAnggaran([{ tahun: 2020, rp_triliun: Number.NaN }], "en")).toEqual([]);
    const asli = barisTabelAnggaran(tabel.anggaran_indonesia, "en");
    expect(asli).toHaveLength(12);
    expect(asli[0].perubahan).toBe("–");
  });
});
