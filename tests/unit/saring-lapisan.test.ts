import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SaringLapisan, { gantiSyarat, syaratAwal } from "@/components/SaringLapisan";
import { terjemah } from "@/lib/i18n";
import { MAKS_TAMPIL, SUMBER_SARING, teksRingkasan, terapkan, type KoleksiSaring, type Syarat } from "@/lib/saring";

const MARKAS: KoleksiSaring = {
  features: [
    { properties: { id: "tni-1", nama: "Mabes TNI", matra: "Gabungan", jenis: "Markas Besar", provinsi: "DKI Jakarta", peringkat: 1 } },
    { properties: { id: "tni-2", nama: "Lanud Halim", matra: "AU", jenis: "Lanud", provinsi: "DKI Jakarta", peringkat: 2 } },
    { properties: { id: "tni-3", nama: "Lanal Batam", matra: "AL", jenis: "Lanal", provinsi: "Kepulauan Riau", peringkat: 3 } },
    { properties: { id: "tni-4", nama: "Kodim 0501", matra: "AD", jenis: "Kodim", provinsi: "Jawa Timur", peringkat: 4 } },
  ],
};
const AWAL = { "markas_tni.geojson": MARKAS };

function render(lang: "id" | "en", awal: Record<string, KoleksiSaring> | null = AWAL, sumberAwal?: string, syarat?: Syarat[]): string {
  return renderToStaticMarkup(createElement(SaringLapisan, { lang, awal, sumberAwal, syaratAwal: syarat }));
}

describe("syarat awal dan penggantian", () => {
  it("rentang penuh untuk angka, daftar kosong untuk kategori, null untuk properti yang tidak ada", () => {
    expect(syaratAwal(MARKAS, "peringkat")).toEqual({ properti: "peringkat", jenis: "angka", bawah: 1, atas: 4 });
    expect(syaratAwal(MARKAS, "matra")).toEqual({ properti: "matra", jenis: "kategori", nilai: [] });
    expect(syaratAwal(MARKAS, "id")).toBeNull();
    const banyak: KoleksiSaring = { features: Array.from({ length: 40 }, (_, i) => ({ properties: { nama: `N${i}` } })) };
    expect(syaratAwal(banyak, "nama")).toEqual({ properti: "nama", jenis: "teks", potongan: "" });
  });

  it("gantiSyarat mengganti menurut properti tanpa mengubah urutan", () => {
    const a: Syarat = { properti: "matra", jenis: "kategori", nilai: [] };
    const b: Syarat = { properti: "peringkat", jenis: "angka", bawah: 1, atas: 4 };
    expect(gantiSyarat([a, b], { ...a, nilai: ["AL"] })).toEqual([{ ...a, nilai: ["AL"] }, b]);
  });
});

describe("bagian Penyaring lapisan di panel data", () => {
  it("tidak menggambar apa pun sebelum data lapisan yang dipilih tiba", () => {
    expect(render("id", null)).toBe("");
    expect(render("id", AWAL, "bandara")).toBe("");
  });

  it("kotak pilihan lapisan dan properti berlabel; tanpa syarat semua titik tampil", () => {
    const isi = render("id");
    expect(isi).toContain(terjemah("id", "filter_title"));
    expect(isi).toContain(`<label for="saring-sumber">${terjemah("id", "filter_source")}</label>`);
    expect(isi).toContain('<option value="tni" selected="">Markas TNI</option>');
    for (const s of SUMBER_SARING) expect(isi).toContain(`<option value="${s.kunci}"`);
    expect(isi).toContain('<option value="matra">matra (kategori)</option>');
    expect(isi).toContain('<option value="peringkat">peringkat (angka)</option>');
    expect(isi).not.toContain('<option value="id">');
    expect(isi).toContain(`aria-live="polite">${teksRingkasan(4, 4, [], "id")}</p>`);
    expect(isi).toContain(">Kodim 0501</td>");
    expect(isi.match(/<tr class="border-t/g)).toHaveLength(4);
    expect(isi).toContain(terjemah("id", "filter_csv"));
  });

  it("syarat aktif menyaring tabel, menampilkan widget sesuai jenis, dan properti yang dipakai hilang dari pilihan", () => {
    const syarat: Syarat[] = [{ properti: "matra", jenis: "kategori", nilai: ["AL", "AU"] }, { properti: "peringkat", jenis: "angka", bawah: 1, atas: 2 }];
    const isi = render("en", AWAL, undefined, syarat);
    const hasil = terapkan(MARKAS, syarat);
    expect(hasil.map((f) => f.properties?.nama)).toEqual(["Lanud Halim"]);
    expect(isi).toContain(`aria-live="polite">${teksRingkasan(4, 1, syarat, "en")}</p>`);
    expect(isi).toContain(">Lanud Halim</td>");
    expect(isi).not.toContain(">Lanal Batam</td>");
    expect(isi).toContain('aria-pressed="true"');
    expect(isi).toContain('id="saring-bawah-peringkat"');
    expect(isi).toContain('value="2"');
    expect(isi).not.toContain('<option value="matra">');
    expect(isi).toContain(`aria-label="${terjemah("en", "filter_remove", { p: "matra" })}"`);
  });

  it("tidak ada yang lolos: tabel hilang, ringkasan tetap; lebih dari MAKS_TAMPIL baris memberi catatan", () => {
    const kosong = render("id", AWAL, undefined, [{ properti: "matra", jenis: "kategori", nilai: ["Marinir"] }]);
    expect(kosong).not.toContain("<table");
    expect(kosong).toContain("Tidak ada titik yang lolos 1 syarat: matra = Marinir.");
    const banyak: KoleksiSaring = { features: Array.from({ length: MAKS_TAMPIL + 5 }, (_, i) => ({ properties: { nama: `N${i}`, matra: "AD" } })) };
    const isi = render("id", { "markas_tni.geojson": banyak });
    expect(isi.match(/<tr class="border-t/g)).toHaveLength(MAKS_TAMPIL);
    expect(isi).toContain(terjemah("id", "filter_more", { n: MAKS_TAMPIL }));
  });
});
