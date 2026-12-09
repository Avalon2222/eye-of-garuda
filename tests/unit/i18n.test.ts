import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BAHASA_BAWAAN, KUNCI_KAMUS, bacaLangTersimpan, formatAngka, langTersimpan, terjemah } from "@/lib/i18n";
import { LAPISAN, LAPISAN_BAWAAN, lapisanDariId } from "@/lib/layers";
import { FAQ, PINTASAN_TEKS, jawabFaq } from "@/lib/pengetahuan";
import { TOUR } from "@/lib/tour";
import { DIR_DATA } from "./bantu";

function tempatIsian(teks: string): string[] {
  return [...teks.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

describe("kamus antarmuka", () => {
  it("setiap kunci punya teks Indonesia dan Inggris yang tidak kosong", () => {
    expect(KUNCI_KAMUS.length).toBeGreaterThan(100);
    for (const k of KUNCI_KAMUS) {
      expect(terjemah("id", k).trim(), `id: ${k}`).not.toBe("");
      expect(terjemah("en", k).trim(), `en: ${k}`).not.toBe("");
    }
  });

  it("tempat isian {…} sama di kedua bahasa", () => {
    for (const k of KUNCI_KAMUS) expect(tempatIsian(terjemah("en", k)), k).toEqual(tempatIsian(terjemah("id", k)));
  });

  it("teks tip harian lengkap dengan nomor urut", () => {
    expect(terjemah("id", "tip_count", { n: 3, total: 16 })).toBe("Tip 3 dari 16");
    expect(terjemah("en", "tip_count", { n: 3, total: 16 })).toBe("Tip 3 of 16");
    expect(terjemah("id", "tip_title")).toBe(terjemah("en", "tip_title"));
    expect(terjemah("en", "tip_all", { n: 16 })).toBe("All tips (16)");
  });

  it("terjemah mengisi tempat isian dan aman untuk kunci asing", () => {
    expect(terjemah("id", "scenario_autoclose", { n: 7 })).toBe("Menutup otomatis dalam 7 dtk");
    expect(terjemah("en", "scenario_autoclose", { n: 7 })).toBe("Closes automatically in 7 s");
    expect(terjemah("id", "tidak_ada" as never)).toBe("tidak_ada");
  });
});

describe("bahasa bawaan", () => {
  it("English sebelum pengunjung memilih sendiri", () => {
    expect(BAHASA_BAWAAN).toBe("en");
    // tanpa localStorage (server, atau penyimpanan diblokir) belum ada pilihan yang tersimpan
    expect(langTersimpan()).toBeNull();
    expect(bacaLangTersimpan()).toBe("en");
  });
});

describe("registri lapisan", () => {
  it("id dan tombol pintasan unik", () => {
    expect(new Set(LAPISAN.map((l) => l.id)).size).toBe(LAPISAN.length);
    expect(new Set(LAPISAN.map((l) => l.tombol)).size).toBe(LAPISAN.length);
  });

  it("nama dan deskripsi tersedia dalam dua bahasa", () => {
    for (const l of LAPISAN) {
      for (const teks of [l.nama, l.deskripsi]) {
        expect(teks.id.trim(), l.id).not.toBe("");
        expect(teks.en.trim(), l.id).not.toBe("");
      }
      expect(l.warna).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("berkas data tiap lapisan statis ada di public/data", () => {
    for (const l of LAPISAN) if (l.berkas) expect(existsSync(path.join(DIR_DATA, l.berkas)), l.berkas).toBe(true);
  });

  it("lapisan bawaan dan pencarian per id konsisten", () => {
    for (const id of LAPISAN_BAWAAN) expect(lapisanDariId(id)?.aktifAwal).toBe(true);
    expect(lapisanDariId("bukan-lapisan")).toBeUndefined();
  });
});

describe("FAQ, pintasan, dan tur", () => {
  it("setiap FAQ punya jawaban dua bahasa dan lapisan yang sah", () => {
    for (const f of FAQ) {
      expect(f.kunci.length).toBeGreaterThan(0);
      expect(f.jawab.id.trim() && f.jawab.en.trim()).toBeTruthy();
      if (f.lapisan) expect(lapisanDariId(f.lapisan), f.lapisan).toBeDefined();
    }
  });

  it("FAQ menjawab pertanyaan umum dan diam untuk yang tidak dikenal", () => {
    expect(jawabFaq("satelit itu apa?", "id")?.lapisan).toBe("satelit");
    expect(jawabFaq("tell me about submarines", "en")?.lapisan).toBe("kapalselam");
    expect(jawabFaq("zzz qqq", "id")).toBeNull();
  });

  it("FAQ menunjukkan tip harian", () => {
    expect(jawabFaq("ada tips?", "id")?.teks).toContain("Tekan I");
    expect(jawabFaq("any tips or tricks?", "en")?.teks).toContain("Press I");
    expect(jawabFaq("tell me about submarines", "en")?.teks).not.toContain("Press I");
  });

  it("FAQ menjelaskan kesegaran data", () => {
    expect(jawabFaq("how fresh is the data?", "en")?.teks).toContain("Data freshness");
    expect(jawabFaq("datanya kapan diperbarui?", "id")?.teks).toContain("Kesegaran data");
    // pertanyaan tentang kapal tetap ke FAQ kapal
    expect(jawabFaq("pakai data ais dari mana?", "id")?.lapisan).toBe("kapal");
  });

  it("FAQ menjelaskan cara mengutip", () => {
    expect(jawabFaq("gimana cara mengutip aplikasi ini?", "id")?.teks).toContain("Cara mengutip");
    expect(jawabFaq("how do I cite this in my paper?", "en")?.teks).toContain("How to cite");
    expect(jawabFaq("ada format bibtex?", "id")?.teks).toContain(".bib");
    // pertanyaan sumber data kapal tetap ke FAQ kapal
    expect(jawabFaq("pakai data ais dari mana?", "id")?.lapisan).toBe("kapal");
  });

  it("pintasan dan langkah tur terisi", () => {
    for (const [tombol, ket] of PINTASAN_TEKS) expect(tombol && ket).toBeTruthy();
    expect(TOUR.length).toBeGreaterThan(2);
  });
});

describe("FAQ: kata kunci pendek", () => {
  it("kunci_pendek: 'leo' dan 'geo' tidak terbaca di dalam kata lain", () => {
    expect(jawabFaq("Kenapa Leonardo tidak muncul?", "id")?.lapisan).not.toBe("satelit");
    expect(jawabFaq("Bagaimana kondisi geopolitik kawasan ini?", "id")?.lapisan).not.toBe("satelit");
    expect(jawabFaq("satelit LEO apa saja yang tampil?", "id")?.lapisan).toBe("satelit");
    expect(jawabFaq("what is GEO orbit", "en")?.lapisan).toBe("satelit");
    expect(jawabFaq("pakai data ais dari mana?", "id")?.lapisan).toBe("kapal");
  });
});

describe("formatAngka", () => {
  it("pemisah ribuan dan desimal mengikuti bahasa", () => {
    expect(formatAngka(35786, "id")).toBe("35.786");
    expect(formatAngka(35786, "en")).toBe("35,786");
    expect(formatAngka(7.6612, "id", 2)).toBe("7,66");
    expect(formatAngka("98.7", "en", 1)).toBe("98.7");
  });

  it("nilai kosong atau bukan angka jadi string kosong", () => {
    expect(formatAngka(null, "id")).toBe("");
    expect(formatAngka("", "en")).toBe("");
    expect(formatAngka("abc", "en")).toBe("");
    expect(formatAngka(0, "id")).toBe("0");
  });
});

describe("FAQ apa yang berubah", () => {
  it("menjawab pertanyaan soal perubahan data di kedua bahasa dan menunjuk panel data", () => {
    expect(jawabFaq("apa yang berubah sejak kemarin?", "id")?.teks).toContain("Apa yang berubah");
    expect(jawabFaq("what changed in the data?", "en")?.teks).toContain("What changed");
    expect(jawabFaq("data bertambah berapa?", "id")?.teks).toContain("panel data");
    expect(jawabFaq("berapa satelit yang berubah dari versi bawaan", "id")?.teks).toContain("CSV");
  });
});
