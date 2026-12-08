import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  apaProyek,
  apaSumber,
  berkasBib,
  bibtexProyek,
  bibtexSumber,
  buatKunci,
  escapeBibtex,
  kutipanSumber,
  periksaSumber,
  PROYEK,
  SUMBER,
  tanggalIso,
  tanggalPanjang,
  teksCff,
  type SumberData,
} from "@/lib/sitasi";

// 8 Des 2026 10:00 UTC = 17:00 WIB
const AKSES = Date.UTC(2026, 11, 8, 10, 0);
const CONTOH: SumberData = {
  kunci: "contoh2025",
  judul: "Data #1 & 50% hal_baru",
  penerbit: "Lembaga Contoh",
  url: "https://contoh.org/data",
  tahun: 2025,
  lisensi: "CC BY 4.0",
  jenis: "dataset",
  dipakai: { id: "Uji", en: "Test" },
};
const TANPA_TAHUN: SumberData = { ...CONTOH, kunci: "tanpatahun", judul: "Katalog", penerbit: "J. C. Penulis.", tahun: undefined, lisensi: undefined, jenis: "api", url: "https://contoh.org/katalog" };

function kurungSeimbang(teks: string): boolean {
  let tingkat = 0;
  for (const c of teks.replace(/\\[{}]/g, "")) {
    tingkat += c === "{" ? 1 : c === "}" ? -1 : 0;
    if (tingkat < 0) return false;
  }
  return tingkat === 0;
}

describe("metadata sumber", () => {
  it("semua sumber rapi dan kuncinya unik", () => {
    expect(SUMBER.length).toBeGreaterThanOrEqual(10);
    expect(periksaSumber()).toEqual([]);
  });

  it("menangkap kunci salah, kunci ganda, tautan bukan http, dan tahun aneh", () => {
    const masalah = periksaSumber([
      { ...CONTOH, kunci: "Kunci Salah", judul: "", url: "ftp://contoh", tahun: 1800 },
      { ...CONTOH, kunci: "dobel" },
      { ...CONTOH, kunci: "dobel" },
    ]).join(" | ");
    for (const p of ["huruf kecil", "wajib diisi", "http", "rentang wajar", "lebih dari sekali"]) expect(masalah).toContain(p);
  });
});

describe("format dasar", () => {
  it("buatKunci menghasilkan ASCII tanpa spasi", () => {
    expect(buatKunci("Eye of Garuda", 2026)).toBe("eyeofgaruda2026");
    expect(buatKunci("Pérez & Co.")).toBe("perezco");
    expect(buatKunci("!!!")).toBe("sumber");
  });

  it("escapeBibtex melindungi karakter khusus LaTeX", () => {
    expect(escapeBibtex("#1 & 50% $x_y")).toBe("\\#1 \\& 50\\% \\$x\\_y");
    expect(escapeBibtex("{a}~^\\")).toBe("\\{a\\}\\textasciitilde{}\\textasciicircum{}\\textbackslash{}");
  });

  it("tanggal mengikuti WIB dan bahasa", () => {
    expect(tanggalPanjang(AKSES, "id")).toBe("8 Desember 2026");
    expect(tanggalPanjang(AKSES, "en")).toBe("December 8, 2026");
    // 31 Des 17:30 UTC sudah 1 Januari di WIB
    expect(tanggalIso(Date.UTC(2026, 11, 31, 17, 30))).toBe("2027-01-01");
  });
});

describe("APA", () => {
  it("sumber dengan dan tanpa tahun, dua bahasa", () => {
    expect(apaSumber(CONTOH, "id", AKSES)).toBe(
      "Lembaga Contoh. (2025). Data #1 & 50% hal_baru [Dataset]. Diakses 8 Desember 2026, dari https://contoh.org/data",
    );
    expect(apaSumber(CONTOH, "en", AKSES)).toBe(
      "Lembaga Contoh. (2025). Data #1 & 50% hal_baru [Dataset]. Retrieved December 8, 2026, from https://contoh.org/data",
    );
    expect(apaSumber(TANPA_TAHUN, "id")).toBe("J. C. Penulis. (t.t.). Katalog [API data]. https://contoh.org/katalog");
    expect(apaSumber(TANPA_TAHUN, "en")).toBe("J. C. Penulis. (n.d.). Katalog [Data API]. https://contoh.org/katalog");
  });

  it("proyek memuat repo, aplikasi, dan tanggal akses bila ada", () => {
    const teks = apaProyek("id", AKSES);
    expect(teks.startsWith("Avalon2222. (2026). Eye of Garuda [Perangkat lunak]. GitHub.")).toBe(true);
    expect(teks).toContain(PROYEK.repo);
    expect(teks.endsWith(`Aplikasi web: ${PROYEK.aplikasi} (diakses 8 Desember 2026).`)).toBe(true);
    expect(apaProyek("en")).toContain("[Computer software]");
    expect(apaProyek("en")).not.toContain("accessed");
  });
});

describe("BibTeX", () => {
  it("entri sumber lengkap dan kurungnya seimbang", () => {
    const e = bibtexSumber(CONTOH, AKSES);
    expect(e.startsWith("@misc{contoh2025,\n")).toBe(true);
    expect(e).toContain("author = {{Lembaga Contoh}}");
    expect(e).toContain("title = {Data \\#1 \\& 50\\% hal\\_baru}");
    expect(e).toContain("howpublished = {\\url{https://contoh.org/data}}");
    expect(e).toContain("note = {Dataset. License: CC BY 4.0. Accessed 2026-12-08}");
    expect(kurungSeimbang(e)).toBe(true);
    expect(bibtexSumber(TANPA_TAHUN)).not.toContain("year");
  });

  it("berkas .bib memuat proyek + semua sumber dengan kunci unik", () => {
    const isi = berkasBib(AKSES);
    const kunci = [...isi.matchAll(/^@misc\{([^,]+),/gm)].map((m) => m[1]);
    expect(kunci).toHaveLength(SUMBER.length + 1);
    expect(new Set(kunci).size).toBe(kunci.length);
    expect(kunci[0]).toBe("eyeofgaruda2026");
    expect(kurungSeimbang(isi)).toBe(true);
    expect(isi.endsWith("}\n")).toBe(true);
    expect(bibtexProyek()).toContain(`\\url{${PROYEK.aplikasi}}`);
  });

  it("kutipanSumber memisahkan tiap sumber dengan baris kosong", () => {
    expect(kutipanSumber("apa", "id", AKSES).split("\n\n")).toHaveLength(SUMBER.length);
    expect(kutipanSumber("bibtex", "en", undefined, [CONTOH, TANPA_TAHUN]).match(/@misc\{/g)).toHaveLength(2);
  });
});

describe("CITATION.cff", () => {
  it("tanda kutip dan garis miring aman, references terisi", () => {
    const teks = teksCff({ ...PROYEK, judul: 'Uji "kutip"', ringkasan: "Satu\\dua", kataKunci: ["data"] }, [CONTOH]);
    expect(teks.startsWith("cff-version: 1.2.0\n")).toBe(true);
    expect(teks).toContain('title: "Uji \\"kutip\\""');
    expect(teks).toContain('abstract: "Satu\\\\dua"');
    expect(teks).toContain('  - alias: "Avalon2222"');
    expect(teks).toContain('date-released: "2026-11-05"');
    expect(teks).toContain("references:\n  - type: data\n");
    expect(teks).toContain("    year: 2025");
    expect(teks.endsWith("\n")).toBe(true);
  });

  it("berkas CITATION.cff di repo selalu sama dengan keluaran teksCff()", () => {
    expect(readFileSync("CITATION.cff", "utf8")).toBe(teksCff());
  });

  it("README memuat kutipan APA terbaru dan semua sumber data", () => {
    const readme = readFileSync("README.md", "utf8");
    expect(readme).toContain("## 📚 Cara mengutip");
    expect(readme).toContain(apaProyek("id"));
    for (const s of SUMBER) expect(readme, s.kunci).toContain(s.url);
  });
});
