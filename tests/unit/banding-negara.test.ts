import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BandingNegara from "@/components/BandingNegara";
import { bandingkanNegara, teksBanding } from "@/lib/banding";
import { terjemah } from "@/lib/i18n";
import type { BarisKawasan } from "@/lib/tabelData";

const DATA: BarisKawasan[] = [
  { negara: "Indonesia", usd_miliar: 10.6, persen_pdb: 0.8, personel_ribu: 400 },
  { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8, personel_ribu: 51 },
  { negara: "Malaysia", usd_miliar: 4, persen_pdb: 1 },
];

function render(lang: "id" | "en", awal?: [string, string], data: BarisKawasan[] = DATA): string {
  return renderToStaticMarkup(createElement(BandingNegara, { lang, data, awal }));
}

describe("bagian Bandingkan dua negara di panel data", () => {
  it("tidak menggambar apa pun tanpa data", () => {
    expect(render("id", undefined, [])).toBe("");
  });

  it("pasangan bawaan Indonesia vs Singapura, kedua kotak pilihan berlabel dan urut abjad", () => {
    const isi = render("id");
    expect(isi).toContain(`aria-label="${terjemah("id", "compare_first")}"`);
    expect(isi).toContain(`aria-label="${terjemah("id", "compare_second")}"`);
    expect(isi).toContain(`aria-label="${terjemah("id", "compare_swap")}"`);
    expect(isi.indexOf("Indonesia</option>")).toBeLessThan(isi.indexOf("Malaysia</option>"));
    expect(isi).toContain('<option value="Indonesia" selected="">Indonesia</option>');
    expect(isi).toContain('<option value="Singapura" selected="">Singapura</option>');
  });

  it("tabel memuat empat metrik, nilai ikut bahasa, rasio, dan pemenang ditandai", () => {
    const isi = render("id");
    for (const kunci of ["compare_usd", "compare_gdp", "compare_personnel", "compare_per_personnel"] as const) expect(isi).toContain(terjemah("id", kunci));
    expect(isi).toContain(">10,6</td>");
    expect(isi).toContain(">14,9</td>");
    expect(isi).toContain(">1,4×</td>");
    expect(isi).toContain('class="py-1 pr-3 text-right tabular-nums text-accent">14,9</td>');
    expect(isi).toContain('class="py-1 pr-3 text-right tabular-nums text-accent">400</td>');
    expect(render("en")).toContain(">1.4×</td>");
  });

  it("pasangan awal bisa ditentukan dan ringkasan pembaca layar ikut", () => {
    const isi = render("en", ["Indonesia", "Malaysia"]);
    const hasil = bandingkanNegara(DATA, "Indonesia", "Malaysia")!;
    expect(isi).toContain(teksBanding(hasil, "en").replace(/–/g, "–"));
    expect(isi).toContain(">–</td>");
    expect(isi).toContain('aria-live="polite"');
  });

  it("tombol unduh CSV tersedia di kedua bahasa", () => {
    expect(render("id")).toContain(terjemah("id", "compare_csv"));
    expect(render("en")).toContain(terjemah("en", "compare_csv"));
  });
});
