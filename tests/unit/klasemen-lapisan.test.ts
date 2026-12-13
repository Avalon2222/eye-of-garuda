import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import KlasemenLapisan, { lebarBatang } from "@/components/KlasemenLapisan";
import { terjemah } from "@/lib/i18n";
import { SUMBER_KLASEMEN, susunKlasemen, teksKlasemen, type KoleksiKlasemen } from "@/lib/klasemen";

const MARKAS: KoleksiKlasemen = {
  features: [
    { properties: { provinsi: "Jawa Timur", matra: "AD" } },
    { properties: { provinsi: "Jawa Timur", matra: "AL" } },
    { properties: { provinsi: "Jawa Tengah", matra: "AD" } },
    { properties: { provinsi: "Aceh", matra: "AD" } },
    { properties: { provinsi: "", matra: "AD" } },
  ],
};
const AWAL = { "markas_tni.geojson": MARKAS };

function render(lang: "id" | "en", awal: Record<string, KoleksiKlasemen> | null = AWAL, sumberAwal?: string, nAwal?: number): string {
  return renderToStaticMarkup(createElement(KlasemenLapisan, { lang, awal, sumberAwal, nAwal }));
}

describe("bagian Klasemen lapisan di panel data", () => {
  it("tidak menggambar apa pun sebelum data sumber yang dipilih tiba", () => {
    expect(render("id", null)).toBe("");
    expect(render("id", AWAL, "bandara-negara")).toBe("");
  });

  it("kotak pilihan sumber dan N berlabel, bawaan markas TNI per provinsi dan 10 teratas", () => {
    const isi = render("id");
    expect(isi).toContain(terjemah("id", "rank_title"));
    expect(isi).toContain(`<label for="klasemen-sumber">${terjemah("id", "rank_source")}</label>`);
    expect(isi).toContain('<option value="tni-provinsi" selected="">Markas TNI per provinsi</option>');
    expect(isi).toContain('<option value="10" selected="">10 teratas</option>');
    for (const s of SUMBER_KLASEMEN) expect(isi).toContain(`<option value="${s.kunci}"`);
  });

  it("tabel: peringkat kompetisi, batang pangsa, baris total; sisa dilipat kalau N kecil", () => {
    const isi = render("id");
    expect(isi.indexOf(">Jawa Timur</td>")).toBeLessThan(isi.indexOf(">Aceh</td>"));
    expect(isi.indexOf(">Aceh</td>"), "seri diurutkan menurut nama").toBeLessThan(isi.indexOf(">Jawa Tengah</td>"));
    expect(isi).toContain('text-dim">1</td>');
    expect(isi).toContain('text-dim">2</td>');
    expect(isi).not.toContain('text-dim">3</td>');
    expect(isi).toContain('style="width:30px"');
    expect(isi).toContain("50,0%");
    expect(isi).toContain(`>${terjemah("id", "rank_total")}</td>`);
    expect(isi).not.toContain("kelompok lain");
    const kecil = render("id", AWAL, undefined, 5).replace(/<[^>]+>/g, " ");
    expect(kecil).toContain("5 teratas");
    const sisa = render("en", { "markas_tni.geojson": { features: Array.from({ length: 7 }, (_, i) => ({ properties: { provinsi: `P${i}` } })) } }, undefined, 5);
    expect(sisa).toContain("2 other groups");
  });

  it("ringkasan untuk pembaca layar dan catatan titik yang tidak ikut, dalam bahasa aktif", () => {
    const isi = render("en", AWAL, "tni-matra");
    const hasil = susunKlasemen(MARKAS, SUMBER_KLASEMEN[1], 10);
    expect(isi).toContain(`aria-live="polite">${teksKlasemen(hasil, "en")}</p>`);
    expect(isi).toContain(">AD</td>");
    expect(isi).not.toContain("left out");
    expect(render("en")).toContain("1 points without provinsi are left out.");
  });

  it("lebar batang: 60 px untuk 100 %, minimal 2 px, nol untuk kosong", () => {
    expect(lebarBatang(100)).toBe(60);
    expect(lebarBatang(0.5)).toBe(2);
    expect(lebarBatang(50)).toBe(30);
    expect(lebarBatang(null)).toBe(0);
    expect(lebarBatang(0)).toBe(0);
  });

  it("tombol unduh CSV tersedia di kedua bahasa", () => {
    expect(render("id")).toContain(terjemah("id", "rank_csv"));
    expect(render("en")).toContain(terjemah("en", "rank_csv"));
  });
});
