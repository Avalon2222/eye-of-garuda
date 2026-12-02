import { describe, expect, it } from "vitest";
import { KUNCI_KAMUS, terjemah } from "@/lib/i18n";
import { anggaranTerkini, cekKualitasAlutsista, cekKualitasAnggaran, cekKualitasKawasan, cekKualitasSemua, laporanMarkdown, namaBerkasLaporan, ringkasKualitas, teksBagikan, type TabelData } from "@/lib/laporanData";
import { bacaData } from "./bantu";

const tabel = bacaData<TabelData>("tabel.json");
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


describe("cek kualitas kawasan", () => {
  it("data asli lolos dan memuat Indonesia", () => {
    const hasil = cekKualitasKawasan(tabel.anggaran_kawasan);
    expect(hasil).toHaveLength(8);
    expect(hasil.filter((p) => p.perhatian)).toEqual([]);
    expect(nilai(hasil, "data_q_indonesia_missing")).toBe(0);
    for (const p of hasil) expect(KUNCI_KAMUS, p.kunci).toContain(p.kunci);
  });

  it("menangkap negara ganda, belanja nol, personel kosong, dan Indonesia yang hilang", () => {
    const hasil = cekKualitasKawasan([
      { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8, personel_ribu: 51, keyakinan: "sedang", sumber: "SIPRI" },
      { negara: "singapura ", usd_miliar: 0, persen_pdb: 0, personel_ribu: undefined, keyakinan: "", sumber: "" },
    ]);
    expect(nilai(hasil, "data_q_country_dup")).toBe(1);
    expect(nilai(hasil, "data_q_usd_nonpos")).toBe(1);
    expect(nilai(hasil, "data_q_region_gdp")).toBe(1);
    expect(nilai(hasil, "data_q_personnel_empty")).toBe(1);
    expect(nilai(hasil, "data_q_indonesia_missing")).toBe(1);
    expect(nilai(hasil, "data_q_region_confidence")).toBe(1);
    expect(nilai(hasil, "data_q_region_source")).toBe(1);
  });
});


describe("cek kualitas alutsista", () => {
  it("data asli: satu jenis tanpa jumlah, sisanya lolos", () => {
    const hasil = cekKualitasAlutsista(tabel.alutsista);
    expect(hasil).toHaveLength(6);
    expect(hasil.filter((p) => p.perhatian).map((p) => p.kunci)).toEqual(["data_q_qty_empty"]);
    expect(nilai(hasil, "data_q_qty_empty")).toBe(1);
    for (const p of hasil) expect(KUNCI_KAMUS, p.kunci).toContain(p.kunci);
  });

  it("menangkap nama ganda dalam satu matra, matra dan status asing", () => {
    const hasil = cekKualitasAlutsista([
      { matra: "AL", nama: "KRI A", jumlah: 2, status: "aktif", sumber: "x" },
      { matra: "al", nama: "kri a", jumlah: 1, status: "Dipesan 2024", sumber: "x" },
      { matra: "AD", nama: "KRI A", jumlah: null, status: "hilang", sumber: "x" },
      { matra: "Marinir", nama: "Tank", jumlah: -1, status: "dibangun", sumber: "" },
    ]);
    expect(nilai(hasil, "data_q_equipment_dup")).toBe(1); // KRI A di AD adalah matra lain, bukan ganda
    expect(nilai(hasil, "data_q_qty_empty")).toBe(2);
    expect(nilai(hasil, "data_q_branch_unknown")).toBe(1);
    expect(nilai(hasil, "data_q_status_unknown")).toBe(1);
    expect(nilai(hasil, "data_q_equipment_source")).toBe(1);
  });
});


describe("ringkasan kualitas", () => {
  it("menggabungkan ketiga tabel dan menghitung yang perlu perhatian", () => {
    const semua = cekKualitasSemua(tabel);
    expect(semua).toHaveLength(21);
    expect(ringkasKualitas(semua)).toEqual({ total: 21, perhatian: 1 });
    expect(ringkasKualitas([])).toEqual({ total: 0, perhatian: 0 });
  });
});


describe("laporan Markdown", () => {
  it("memuat judul, tabel anggaran, catatan CAGR, peringkat kawasan, matra, dan hasil cek dalam dua bahasa", () => {
    const tanggal = new Date("2026-12-02T03:00:00Z");
    const id = laporanMarkdown(tabel, "id", tanggal);
    expect(id.startsWith(`# ${terjemah("id", "report_title")}`)).toBe(true);
    expect(id).toContain("Dibuat: 2026-12-02 · https://eye-of-garuda.vercel.app");
    expect(id).toContain("| 2015 | 102,3 | 0,9 | sedang |");
    expect(id).toContain("- Rata-rata tumbuh +");
    expect(id).toContain("Indonesia: peringkat ");
    expect(id).toContain("- **AD**: 3 jenis");
    expect(id).toContain("1 dari 21 pemeriksaan perlu perhatian");
    expect(id).toContain("- Jumlah kosong: 1");
    const en = laporanMarkdown(tabel, "en", tanggal);
    expect(en).toContain("Generated: 2026-12-02");
    expect(en).toContain("| 2015 | 102.3 | 0.9 | sedang |");
    expect(en).toContain("1 of 21 checks need attention");
    expect(en).toContain("- Missing quantity: 1");
  });

  it("anggaran terkini melewati usulan RAPBN", () => {
    expect(anggaranTerkini(tabel.anggaran_indonesia)?.keyakinan).not.toBe("rendah");
    expect(anggaranTerkini([{ tahun: 2026, rp_triliun: 1, keyakinan: "rendah" }])?.tahun).toBe(2026);
    expect(anggaranTerkini([])).toBeNull();
  });
});


describe("nama berkas laporan", () => {
  it("mengikuti bahasa dan tanggal", () => {
    const tanggal = new Date("2026-12-02T03:00:00Z");
    expect(namaBerkasLaporan("id", tanggal)).toBe("laporan-data-eye-of-garuda-2026-12-02.md");
    expect(namaBerkasLaporan("en", tanggal)).toBe("eye-of-garuda-data-report-2026-12-02.md");
  });
});


describe("teks bagikan", () => {
  it("menyebut anggaran terkini, pertumbuhan, peringkat kawasan, tautan situs, dan muat dalam 280 karakter", () => {
    const kini = anggaranTerkini(tabel.anggaran_indonesia)!;
    const id = teksBagikan(tabel, "id");
    expect(id.startsWith(`Eye of Garuda · Anggaran pertahanan Indonesia ${kini.tahun}: Rp `)).toBe(true);
    expect(id).toContain("Rata-rata tumbuh +");
    expect(id).toContain("peringkat ");
    expect(id.endsWith("https://eye-of-garuda.vercel.app #pertahanan")).toBe(true);
    expect(id.length).toBeLessThanOrEqual(280);
    const en = teksBagikan(tabel, "en");
    expect(en).toContain(`Indonesia's defense budget ${kini.tahun}: Rp `);
    expect(en).toContain("Average growth +");
  });

  it("dipotong dengan elipsis bila melebihi batas, dan tetap ada tanpa data anggaran", () => {
    const pendek = teksBagikan(tabel, "id", 60);
    expect(pendek.length).toBeLessThanOrEqual(60);
    expect(pendek.endsWith("…")).toBe(true);
    expect(teksBagikan({ ...tabel, anggaran_indonesia: [] }, "en")).toBe("Eye of Garuda · https://eye-of-garuda.vercel.app");
  });
});
