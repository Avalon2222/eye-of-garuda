import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PerubahanData from "@/components/PerubahanData";
import { terjemah } from "@/lib/i18n";
import { bandingkanSumber, teksPerubahan, type BarisPerubahan, type Hitungan } from "@/lib/perubahan";

const h = (nilai: number | null, waktu: string | null = null): Hitungan => ({ nilai, waktu });
const BARIS: BarisPerubahan[] = [
  bandingkanSumber("ships", h(0, "2026-11-12T00:00:00Z"), h(1212, "2026-12-09T05:00:00Z")),
  bandingkanSumber("satellites", h(900, "2026-11-12"), h(900, "2026-12-09")),
  bandingkanSumber("sipri", h(9858, "2026-12-01"), h(null)),
];

/** Teks seperti yang ditulis React ke HTML (tanda kutip dan panah di-escape). */
function html(teks: string): string {
  return teks.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function render(lang: "id" | "en", awal: BarisPerubahan[] = BARIS): string {
  return renderToStaticMarkup(createElement(PerubahanData, { lang, awal }));
}

describe("bagian Apa yang berubah di panel data", () => {
  it("tidak menggambar apa pun sebelum data tiba", () => {
    expect(renderToStaticMarkup(createElement(PerubahanData, { lang: "id" }))).toBe("");
  });

  it("ringkasan menyebut jumlah sumber yang berubah, hijau kalau semua sama", () => {
    expect(render("id")).toContain(terjemah("id", "change_attention", { n: 2, total: 3 }));
    const sama = [bandingkanSumber("satellites", h(900, "2026-11-12"), h(900, "2026-12-09"))];
    const isi = render("en", sama);
    expect(isi).toContain(terjemah("en", "change_ok", { total: 1 }));
    expect(isi).toContain("text-emerald-300");
  });

  it("setiap baris punya nilai bawaan, live, selisih bertanda, dan label pembaca layar", () => {
    const isi = render("id");
    for (const b of BARIS) expect(isi, b.sumber).toContain(`aria-label="${html(teksPerubahan(b, "id"))}"`);
    expect(isi).toContain("+1.212 · bertambah");
    expect(isi).toContain("0 · sama");
    expect(isi).toContain("? · tidak terbaca");
    expect(isi).toContain("12 Nov 2026");
    const en = render("en");
    expect(en).toContain("+1,212 · up");
    expect(en).toContain("9 Dec 2026");
  });

  it("tombol unduh CSV tersedia di kedua bahasa", () => {
    expect(render("id")).toContain(terjemah("id", "change_csv"));
    expect(render("en")).toContain(terjemah("en", "change_csv"));
  });
});
