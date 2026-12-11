import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import KamusData from "@/components/KamusData";
import { terjemah } from "@/lib/i18n";
import { kamusTabel, teksKamus, type Baris, type KunciTabel } from "@/lib/kamusData";

const DATA: Partial<Record<KunciTabel, Baris[]>> = {
  anggaran_kawasan: [
    { negara: "Indonesia", usd_miliar: 10.6, persen_pdb: 0.8, personel_ribu: 400 },
    { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8, personel_ribu: null },
  ],
  alutsista: [{ matra: "AD", nama: "Tank Leopard 2", jumlah: 103, status: "aktif" }],
};

function html(teks: string): string {
  return teks.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function render(lang: "id" | "en", awal?: KunciTabel, data: Partial<Record<KunciTabel, Baris[]>> | null = DATA): string {
  return renderToStaticMarkup(createElement(KamusData, { lang, data, awal }));
}

describe("bagian Kamus data di panel data", () => {
  it("tidak menggambar apa pun tanpa tabel", () => {
    expect(render("id", undefined, null)).toBe("");
    expect(render("id", undefined, {})).toBe("");
  });

  it("judul, catatan, dan kotak pilihan tabel tampil dengan tabel pertama terpilih", () => {
    const isi = render("id");
    expect(isi).toContain(terjemah("id", "dict_title"));
    expect(isi).toContain(terjemah("id", "dict_note"));
    expect(isi).toContain(`aria-label="${terjemah("id", "dict_table")}"`);
    expect(isi).toContain('<option value="anggaran_kawasan" selected="">Belanja militer kawasan</option>');
    expect(isi).toContain('<option value="alutsista">Alutsista TNI</option>');
    expect(isi).toContain("2 baris · 4 kolom");
  });

  it("setiap kolom punya baris dengan jenis, terisi, unik, rentang, dan contoh; baris dengan kosong ditandai kuning", () => {
    const isi = render("id");
    for (const kunci of ["dict_col_name", "dict_col_type", "dict_col_filled", "dict_col_unique", "dict_col_range", "dict_col_examples"] as const) expect(isi).toContain(terjemah("id", kunci));
    expect(isi).toContain("personel_ribu");
    expect(isi).toContain('class="py-1 pr-3 text-right tabular-nums text-amber-300">1</td>');
    expect(isi).toContain(">10,6 – 14,9</td>");
    expect(isi).toContain(">Indonesia · Singapura</td>");
    expect(render("en")).toContain(">10.6 – 14.9</td>");
  });

  it("tabel awal bisa ditentukan dan ringkasannya dibacakan pembaca layar", () => {
    const isi = render("en", "alutsista");
    expect(isi).toContain('<option value="alutsista" selected="">TNI equipment</option>');
    expect(isi).toContain("1 rows · 4 columns");
    expect(isi).toContain(html(teksKamus(kamusTabel("alutsista", DATA.alutsista!), "en")));
    expect(isi).toContain('aria-live="polite"');
    expect(isi).toContain("2 tables, 8 columns, 3 rows.");
  });

  it("tombol unduh Markdown dan CSV tersedia di kedua bahasa", () => {
    for (const lang of ["id", "en"] as const) {
      const isi = render(lang);
      expect(isi).toContain(terjemah(lang, "dict_md"));
      expect(isi).toContain(terjemah(lang, "dict_csv"));
    }
  });
});
