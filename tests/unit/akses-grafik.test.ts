import { describe, expect, it } from "vitest";
import { deskripsiAnggaran } from "@/lib/aksesGrafik";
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
