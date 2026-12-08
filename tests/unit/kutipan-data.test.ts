import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import KutipanData from "@/components/KutipanData";
import { terjemah } from "@/lib/i18n";
import { apaProyek, NAMA_BERKAS_BIB, SUMBER } from "@/lib/sitasi";

const AKSES = Date.UTC(2026, 11, 8, 10, 0);

/** Teks seperti yang ditulis React ke HTML (tanda kutip dan & di-escape). */
function html(teks: string): string {
  return teks.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function render(lang: "id" | "en"): string {
  return renderToStaticMarkup(createElement(KutipanData, { lang, diakses: AKSES }));
}

describe("bagian Cara mengutip di panel data", () => {
  it("menampilkan kutipan APA aplikasi dengan tanggal akses sesuai bahasa", () => {
    expect(render("id")).toContain(html(apaProyek("id", AKSES)));
    expect(render("en")).toContain(html(apaProyek("en", AKSES)));
    expect(render("en")).toContain("December 8, 2026");
  });

  it("setiap sumber data tampil dengan tautan aslinya", () => {
    const isi = render("id");
    for (const s of SUMBER) expect(isi, s.kunci).toContain(`href="${html(s.url)}"`);
    expect(isi).toContain(html(terjemah("id", "cite_sources", { n: SUMBER.length })));
  });

  it("pilihan gaya APA/BibTeX bisa dibaca pembaca layar, APA aktif lebih dulu", () => {
    const isi = render("en");
    expect(isi).toContain(`aria-label="${terjemah("en", "cite_style")}"`);
    expect(isi).toMatch(/aria-pressed="true"[^>]*>APA</);
    expect(isi).toMatch(/aria-pressed="false"[^>]*>BibTeX</);
  });

  it("tombol unduh .bib tersedia di kedua bahasa", () => {
    expect(render("id")).toContain("Unduh semua kutipan (.bib)");
    expect(render("en")).toContain("Download all citations (.bib)");
    expect(NAMA_BERKAS_BIB).toMatch(/^sitasi_eye-of-garuda\.bib$/);
  });
});
