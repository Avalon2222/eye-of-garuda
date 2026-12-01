import { describe, expect, it } from "vitest";
import { cagrAnggaran, lonjakanTerbesar, perubahanTahunan } from "@/lib/tabelData";

describe("perubahan anggaran per tahun", () => {
  it("dibandingkan dengan tahun tepat sebelumnya, tahun bolong tidak", () => {
    const p = perubahanTahunan([
      { tahun: 2022, rp_triliun: 110 },
      { tahun: 2021, rp_triliun: 100 },
      { tahun: 2024, rp_triliun: 200 },
      { tahun: 2025, rp_triliun: 150 },
    ]);
    expect(p.map((x) => x.tahun)).toEqual([2021, 2022, 2024, 2025]);
    expect(p[0].persen).toBeNull();
    expect(p[1].persen).toBeCloseTo(10);
    expect(p[2].persen).toBeNull();
    expect(p[3].persen).toBeCloseTo(-25);
  });

  it("kenaikan dan penurunan terbesar", () => {
    const l = lonjakanTerbesar([
      { tahun: 2020, rp_triliun: 100 },
      { tahun: 2021, rp_triliun: 120 },
      { tahun: 2022, rp_triliun: 108 },
      { tahun: 2023, rp_triliun: 216 },
    ]);
    expect(l.naik?.tahun).toBe(2023);
    expect(l.naik?.persen).toBeCloseTo(100);
    expect(l.turun?.tahun).toBe(2022);
    expect(lonjakanTerbesar([{ tahun: 2020, rp_triliun: 1 }])).toEqual({ naik: null, turun: null });
  });
});

describe("CAGR anggaran", () => {
  it("tahun berkeyakinan rendah tidak jadi titik akhir", () => {
    const c = cagrAnggaran([
      { tahun: 2020, rp_triliun: 100, keyakinan: "sedang" },
      { tahun: 2022, rp_triliun: 121, keyakinan: "sedang" },
      { tahun: 2023, rp_triliun: 400, keyakinan: "rendah" },
    ]);
    expect(c).not.toBeNull();
    expect(c?.dari).toBe(2020);
    expect(c?.sampai).toBe(2022);
    expect(c?.persen).toBeCloseTo(10);
  });

  it("kurang dari dua tahun yang sah menghasilkan null", () => {
    expect(cagrAnggaran([{ tahun: 2020, rp_triliun: 100 }, { tahun: 2021, rp_triliun: 0 }])).toBeNull();
  });
});
