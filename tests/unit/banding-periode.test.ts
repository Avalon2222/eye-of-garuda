import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BandingPeriode from "@/components/BandingPeriode";
import type { DataSipri } from "@/lib/analisis";
import { terjemah } from "@/lib/i18n";
import { bandingkanPeriode, teksPeriode } from "@/lib/periode";

const DATA: DataSipri = {
  tujuan: { nama: "Jakarta", lat: -6.2, lon: 106.8 },
  periode: "2020–2023",
  tahun: [2020, 2021, 2022, 2023],
  satuan: "juta TIV",
  total_tiv_juta: 400,
  total_per_tahun: [100, 50, 150, 100],
  catatan: "",
  pemasok: [
    { negara: "Korea Selatan", negara_en: "South Korea", lat: 37.5, lon: 127, tiv_juta: 180, persen: 45, seri: [60, 20, 60, 40], contoh: "", sumber: "", url: "" },
    { negara: "Prancis", negara_en: "France", lat: 48.9, lon: 2.3, tiv_juta: 120, persen: 30, seri: [0, 0, 70, 50], contoh: "", sumber: "", url: "" },
  ],
};

function render(lang: "id" | "en", awal: DataSipri | null = DATA, pemisahAwal?: number): string {
  return renderToStaticMarkup(createElement(BandingPeriode, { lang, awal, pemisahAwal }));
}

describe("bagian Bandingkan dua periode di panel data", () => {
  it("tidak menggambar apa pun sebelum data tiba atau tanpa deret tahun", () => {
    expect(render("id", null)).toBe("");
    expect(render("id", { ...DATA, tahun: undefined })).toBe("");
  });

  it("pemisah bawaan di paruh kedua, kotak pilihan berlabel tanpa tahun pertama", () => {
    const isi = render("id");
    expect(isi).toContain(terjemah("id", "period_title"));
    expect(isi).toContain(`<label for="periode-pemisah">${terjemah("id", "period_split")}</label>`);
    expect(isi).toContain('<option value="2022" selected="">2022</option>');
    expect(isi).not.toContain('<option value="2020"');
    expect(isi).toContain("A 2020–2021 · B 2022–2023");
  });

  it("tabel: baris total lalu pemasok urut periode B dengan pangsa, selisih bertanda, dan warna arah", () => {
    const isi = render("id");
    expect(isi.indexOf(">Total</td>")).toBeLessThan(isi.indexOf(">Prancis</td>"));
    expect(isi.indexOf(">Prancis</td>")).toBeLessThan(isi.indexOf(">Korea Selatan</td>"));
    expect(isi).toContain(">150</td>");
    expect(isi).toContain(">250</td>");
    expect(isi).toContain('text-emerald-300">+100</td>');
    expect(isi).toContain('text-emerald-300">+67%</td>');
    expect(isi).toContain('<span class="ml-1 text-[9.5px] text-dim">40%</span>');
    expect(isi).toContain('text-emerald-300">—</td>'); // Prancis mulai dari nol: persen tak terdefinisi
  });

  it("tahun pemisah lain mengubah kedua rentang; nama pemasok dan ringkasan ikut bahasa", () => {
    const isi = render("en", DATA, 2023);
    expect(isi).toContain("A 2020–2022 · B 2023");
    expect(isi).toContain(">South Korea</td>");
    const hasil = bandingkanPeriode(DATA, { awal: 2020, akhir: 2022 }, { awal: 2023, akhir: 2023 })!;
    expect(isi).toContain(`aria-live="polite">${teksPeriode(hasil, "en").replace(/"/g, "&quot;")}</p>`);
  });

  it("tombol unduh CSV tersedia di kedua bahasa", () => {
    expect(render("id")).toContain(terjemah("id", "period_csv"));
    expect(render("en")).toContain(terjemah("en", "period_csv"));
  });
});
