import { describe, expect, it } from "vitest";
import { potongSorot } from "@/lib/cari";
import {
  cariIstilah,
  GLOSARIUM,
  glosariumMarkdown,
  istilahUntukLapisan,
  jawabIstilah,
  lapisanIstilah,
  namaBerkasGlosarium,
  normalkan,
  ringkasHasil,
  teksSalinIstilah,
  type EntriGlosarium,
} from "@/lib/glosarium";

const CONTOH: EntriGlosarium[] = [
  { kunci: "a", istilah: { id: "Alfa", en: "Alpha" }, arti: { id: "Huruf pertama, sebelum beta.", en: "First letter, before beta." } },
  { kunci: "b", istilah: { id: "Beta", en: "Beta" }, arti: { id: "Huruf kedua.", en: "Second letter." } },
  { kunci: "c", istilah: { id: "Café", en: "Cafe" }, arti: { id: "Istilah beraksen.", en: "Accented term." } },
];

describe("GLOSARIUM", () => {
  it("lengkap dalam dua bahasa dan kuncinya unik", () => {
    expect(GLOSARIUM.length).toBeGreaterThanOrEqual(15);
    const kunci = GLOSARIUM.map((e) => e.kunci);
    expect(new Set(kunci).size).toBe(kunci.length);
    for (const e of GLOSARIUM) {
      expect(e.kunci).toMatch(/^[a-z0-9-]+$/);
      for (const lang of ["id", "en"] as const) {
        expect(e.istilah[lang].trim()).toBe(e.istilah[lang]);
        expect(e.arti[lang].length, `${e.kunci}/${lang}`).toBeGreaterThan(30);
        expect(e.arti[lang].endsWith("."), `${e.kunci}/${lang}`).toBe(true);
      }
    }
  });
});

describe("normalkan", () => {
  it("menghapus aksen, huruf besar, dan spasi berlebih", () => {
    expect(normalkan("  Zóna   EKONOMI ")).toBe("zona ekonomi");
    expect(normalkan(null)).toBe("");
  });
});

describe("cariIstilah", () => {
  it("kueri kosong mengembalikan semua entri urut abjad bahasa aktif", () => {
    expect(cariIstilah(" ", "id", CONTOH).map((e) => e.kunci)).toEqual(["a", "b", "c"]);
    expect(cariIstilah("", "en").length).toBe(GLOSARIUM.length);
  });

  it("cocok di nama didahulukan, lalu cocok di penjelasan", () => {
    expect(cariIstilah("beta", "id", CONTOH).map((e) => e.kunci)).toEqual(["b", "a"]);
  });

  it("nama istilah dicari di kedua bahasa", () => {
    expect(cariIstilah("eez", "id")[0].kunci).toBe("zee");
    expect(cariIstilah("zee", "en")[0].kunci).toBe("zee");
  });

  it("tidak peka huruf besar dan aksen", () => {
    expect(cariIstilah("CAFE", "id", CONTOH)[0].kunci).toBe("c");
    expect(cariIstilah("ADS-B", "en")[0].kunci).toBe("adsb");
  });

  it("tidak ada hasil untuk kueri asing", () => {
    expect(cariIstilah("zzzz", "id", CONTOH)).toEqual([]);
  });
});

describe("ringkasHasil", () => {
  it("menulis jumlah hasil dalam bahasa aktif", () => {
    expect(ringkasHasil(3, 20, "id")).toBe("3 dari 20 istilah");
    expect(ringkasHasil(3, 20, "en")).toBe("3 of 20 terms");
  });

  it("hasil kosong memakai pesan tidak ditemukan", () => {
    expect(ringkasHasil(0, 20, "id")).toBe("Istilah tidak ditemukan. Coba kata lain.");
    expect(ringkasHasil(0, 20, "en")).toBe("No matching term. Try another word.");
  });
});

describe("sorotan hasil glosarium", () => {
  it("setiap hasil pencarian punya bagian yang bisa ditebalkan", () => {
    for (const [q, lang] of [["tle", "en"], ["pangkalan", "id"], ["radius", "en"]] as const) {
      const hasil = cariIstilah(q, lang);
      expect(hasil.length, q).toBeGreaterThan(0);
      for (const e of hasil) {
        const bagian = [...potongSorot(e.istilah.id, q), ...potongSorot(e.istilah.en, q), ...potongSorot(e.arti[lang], q)];
        expect(bagian.some((b) => b.cocok), `${q}: ${e.kunci}`).toBe(true);
      }
    }
  });
});

describe("glosariumMarkdown", () => {
  it("menulis judul lalu satu baris per istilah, urut abjad", () => {
    const md = glosariumMarkdown("id", CONTOH);
    expect(md.split("\n").slice(0, 5)).toEqual([
      "# Eye of Garuda · Glossary",
      "",
      "- **Alfa**: Huruf pertama, sebelum beta.",
      "- **Beta**: Huruf kedua.",
      "- **Café**: Istilah beraksen.",
    ]);
    expect(md.endsWith("\n")).toBe(true);
  });

  it("memuat semua istilah dalam bahasa aktif", () => {
    const md = glosariumMarkdown("en");
    expect(md.match(/^- \*\*/gm)?.length).toBe(GLOSARIUM.length);
    expect(md).toContain("- **EEZ**: Exclusive Economic Zone");
  });

  it("nama berkas mengikuti bahasa", () => {
    expect(namaBerkasGlosarium("id")).toBe("glosarium-eye-of-garuda.md");
    expect(namaBerkasGlosarium("en")).toBe("glossary-eye-of-garuda.md");
  });
});

describe("teksSalinIstilah", () => {
  it("memuat nama, definisi bahasa aktif, dan sumbernya", () => {
    expect(teksSalinIstilah(CONTOH[1], "id")).toBe("Beta: Huruf kedua. (Eye of Garuda)");
    const zee = GLOSARIUM.find((e) => e.kunci === "zee")!;
    expect(teksSalinIstilah(zee, "en").startsWith("EEZ: Exclusive Economic Zone")).toBe(true);
  });
});

describe("lapisanIstilah", () => {
  it("setiap lapisan yang disebut glosarium memang ada di peta", () => {
    for (const e of GLOSARIUM.filter((x) => x.lapisan)) expect(lapisanIstilah(e)?.id, e.kunci).toBe(e.lapisan);
  });

  it("sebagian besar istilah punya lapisan, sisanya null", () => {
    expect(GLOSARIUM.filter((e) => lapisanIstilah(e)).length).toBeGreaterThanOrEqual(15);
    expect(lapisanIstilah(CONTOH[0])).toBeNull();
    expect(lapisanIstilah(GLOSARIUM.find((e) => e.kunci === "adsb")!)?.id).toBe("pesawat");
  });
});

describe("jawabIstilah", () => {
  it("menjawab pertanyaan definisi dalam dua bahasa", () => {
    expect(jawabIstilah("Apa itu ALKI?", "id")?.teks).toMatch(/^\*\*ALKI\*\*: Alur Laut Kepulauan Indonesia/);
    expect(jawabIstilah("what does TLE mean", "en")?.teks).toMatch(/^\*\*TLE\*\*: Two-Line Element/);
    expect(jawabIstilah("TIV itu apa", "id")?.lapisan).toBe("sipri");
    expect(jawabIstilah("what is the nine-dash line?", "en")?.teks).toContain("Nine-dash line");
    expect(jawabIstilah("apa itu BibTeX?", "id")?.teks).toMatch(/^\*\*BibTeX\*\*: Format daftar pustaka/);
    expect(jawabIstilah("what is CFF?", "en")?.teks).toContain("Cite this repository");
  });

  it("mengenali nama dalam bahasa lain dan tanpa tanda hubung", () => {
    expect(jawabIstilah("what is an EEZ", "en")?.lapisan).toBe("zee");
    expect(jawabIstilah("apa itu adsb", "id")?.lapisan).toBe("pesawat");
    expect(jawabIstilah("meaning of GEO orbit", "en")?.teks).toContain("LEO / MEO / GEO");
  });

  it("bukan pertanyaan definisi atau istilah asing -> null", () => {
    expect(jawabIstilah("tampilkan kapal di Natuna", "id")).toBeNull();
    expect(jawabIstilah("what is the weather", "en")).toBeNull();
    // "ais" tidak boleh cocok di tengah kata lain seperti "raise"
    expect(jawabIstilah("what does raise mean", "en")).toBeNull();
  });
});

describe("istilahUntukLapisan", () => {
  it("mengambil istilah satu lapisan, urut abjad", () => {
    expect(istilahUntukLapisan("kapal", "en").map((e) => e.kunci)).toEqual(["ais", "mmsi"]);
    expect(istilahUntukLapisan("satelit", "id").map((e) => e.kunci)).toEqual(["orbit", "sgp4", "tle"]);
    expect(istilahUntukLapisan("tni", "id").map((e) => e.istilah.id)).toEqual(["Kogabwilhan", "Lantamal", "Lanud"]);
  });

  it("lapisan tanpa istilah mengembalikan daftar kosong", () => {
    expect(istilahUntukLapisan("bandara", "id")).toEqual([]);
    expect(istilahUntukLapisan("tidak-ada", "en")).toEqual([]);
  });
});

describe("istilah delta", () => {
  it("ada di glosarium dan bisa dicari lewat Δ maupun kata delta", () => {
    const delta = GLOSARIUM.find((e) => e.kunci === "delta");
    expect(delta?.istilah.en).toBe("Delta (Δ)");
    expect(cariIstilah("delta", "id").map((e) => e.kunci)).toContain("delta");
    expect(cariIstilah("Δ", "en").map((e) => e.kunci)).toContain("delta");
    expect(delta?.arti.id).toContain("Apa yang berubah");
  });
});
