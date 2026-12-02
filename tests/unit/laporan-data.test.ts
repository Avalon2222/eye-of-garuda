import { describe, expect, it } from "vitest";
import { KUNCI_KAMUS } from "@/lib/i18n";
import { cekKualitasAnggaran } from "@/lib/laporanData";
import { bacaData } from "./bantu";

const tabel = bacaData<{ anggaran_indonesia: Parameters<typeof cekKualitasAnggaran>[0] }>("tabel.json");
const nilai = (daftar: { kunci: string; nilai: number }[], kunci: string) => daftar.find((p) => p.kunci === kunci)?.nilai;

describe("cek kualitas anggaran Indonesia", () => {
  it("data asli lolos semua pemeriksaan dan labelnya ada di kamus", () => {
    const hasil = cekKualitasAnggaran(tabel.anggaran_indonesia);
    expect(hasil).toHaveLength(7);
    expect(hasil.filter((p) => p.perhatian)).toEqual([]);
    expect(nilai(hasil, "data_q_budget_rows")).toBe(12);
    for (const p of hasil) expect(KUNCI_KAMUS, p.kunci).toContain(p.kunci);
  });

  it("menangkap tahun ganda dan bolong, pagu nol, % PDB mustahil, keyakinan asing, sumber kosong", () => {
    const hasil = cekKualitasAnggaran([
      { tahun: 2020, rp_triliun: 100, persen_pdb: 0.8, keyakinan: "sedang", sumber: "A" },
      { tahun: 2020, rp_triliun: 0, persen_pdb: 12, keyakinan: "kira-kira", sumber: "" },
      { tahun: 2023, rp_triliun: 120, persen_pdb: 0.9, keyakinan: "rendah", sumber: "B" },
    ]);
    expect(nilai(hasil, "data_q_year_dup")).toBe(1);
    expect(nilai(hasil, "data_q_year_gap")).toBe(2); // 2021 dan 2022
    expect(nilai(hasil, "data_q_budget_nonpos")).toBe(1);
    expect(nilai(hasil, "data_q_budget_gdp")).toBe(1);
    expect(nilai(hasil, "data_q_budget_confidence")).toBe(1);
    expect(nilai(hasil, "data_q_budget_source")).toBe(1);
    expect(hasil.filter((p) => p.perhatian)).toHaveLength(6);
  });

  it("tabel kosong hanya menandai jumlah baris", () => {
    const hasil = cekKualitasAnggaran([]);
    expect(hasil.filter((p) => p.perhatian).map((p) => p.kunci)).toEqual(["data_q_budget_rows"]);
  });
});
