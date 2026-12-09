import { describe, expect, it } from "vitest";
import { LAPISAN, type LayerId } from "@/lib/layers";
import { geserTip, hariWib, indeksBergilir, indeksTipHariIni, lapisanAksi, teksTip, tipHariIni, TIPS, type Tip } from "@/lib/tips";

const CONTOH: Tip[] = [
  { kunci: "a", teks: { id: "Satu.", en: "One." } },
  { kunci: "b", teks: { id: "Dua.", en: "Two." } },
  { kunci: "c", teks: { id: "Tiga.", en: "Three." } },
];

describe("TIPS", () => {
  it("dua bahasa, kunci unik, pendek, dan diakhiri tanda baca", () => {
    expect(TIPS.length).toBeGreaterThanOrEqual(12);
    const kunci = TIPS.map((t) => t.kunci);
    expect(new Set(kunci).size).toBe(kunci.length);
    for (const t of TIPS) {
      expect(t.kunci).toMatch(/^[a-z0-9-]+$/);
      for (const lang of ["id", "en"] as const) {
        const s = t.teks[lang];
        expect(s.trim(), `${t.kunci}/${lang}`).toBe(s);
        expect(s.length, `${t.kunci}/${lang}`).toBeGreaterThan(30);
        expect(s.length, `${t.kunci}/${lang}`).toBeLessThanOrEqual(140);
        expect(s, `${t.kunci}/${lang}`).toMatch(/[.?!"]$/);
      }
    }
  });

  it("tip yang menyebut tombol ikut menuliskannya di teks", () => {
    for (const t of TIPS) {
      if (!t.tombol || /^\d$/.test(t.tombol)) continue;
      expect(t.teks.id, t.kunci).toContain(t.tombol);
      expect(t.teks.en, t.kunci).toContain(t.tombol);
    }
  });
});

describe("hariWib", () => {
  it("berganti tengah malam WIB, bukan UTC", () => {
    // 6 Des 16:59 UTC = 23:59 WIB, 17:00 UTC = 00:00 WIB tanggal 7
    const sebelum = hariWib(Date.UTC(2026, 11, 6, 16, 59));
    const sesudah = hariWib(Date.UTC(2026, 11, 6, 17, 0));
    expect(sesudah - sebelum).toBe(1);
    expect(hariWib(Date.UTC(2026, 11, 6, 0, 0))).toBe(sebelum);
  });

  it("menerima Date dan angka", () => {
    const t = Date.UTC(2026, 0, 1, 12);
    expect(hariWib(new Date(t))).toBe(hariWib(t));
  });
});

describe("indeksBergilir", () => {
  it("selalu di dalam daftar, juga untuk angka negatif", () => {
    expect(indeksBergilir(0, 3)).toBe(0);
    expect(indeksBergilir(4, 3)).toBe(1);
    expect(indeksBergilir(-1, 3)).toBe(2);
    expect(indeksBergilir(-7, 3)).toBe(2);
  });

  it("daftar kosong atau angka rusak -> -1", () => {
    expect(indeksBergilir(5, 0)).toBe(-1);
    expect(indeksBergilir(Number.NaN, 3)).toBe(-1);
  });
});

describe("tipHariIni", () => {
  it("sama sepanjang satu hari WIB", () => {
    const pagi = Date.UTC(2026, 11, 5, 17, 30); // 00:30 WIB
    const malam = Date.UTC(2026, 11, 6, 16, 30); // 23:30 WIB
    expect(tipHariIni(pagi, CONTOH)).toBe(tipHariIni(malam, CONTOH));
  });

  it("bergilir ke semua tip dalam beberapa hari berturut-turut", () => {
    const awal = Date.UTC(2026, 11, 6, 5);
    const terlihat = new Set([0, 1, 2].map((h) => tipHariIni(awal + h * 86_400_000, CONTOH)?.kunci));
    expect(terlihat).toEqual(new Set(["a", "b", "c"]));
    expect(indeksTipHariIni(awal + 86_400_000, CONTOH)).toBe(geserTip(indeksTipHariIni(awal, CONTOH), 1, 3));
  });

  it("daftar kosong -> null", () => {
    expect(tipHariIni(Date.now(), [])).toBeNull();
  });

  it("bawaannya memakai TIPS dan waktu sekarang", () => {
    expect(TIPS).toContain(tipHariIni());
  });
});

describe("geserTip & teksTip", () => {
  it("berputar di kedua ujung", () => {
    expect(geserTip(2, 1, 3)).toBe(0);
    expect(geserTip(0, -1, 3)).toBe(2);
    expect(geserTip(1, 0, 3)).toBe(1);
    expect(geserTip(TIPS.length - 1, 1)).toBe(0);
  });

  it("memilih bahasa", () => {
    expect(teksTip(CONTOH[1], "id")).toBe("Dua.");
    expect(teksTip(CONTOH[1], "en")).toBe("Two.");
  });
});

describe("aksi tip", () => {
  it("lapisan yang dinyalakan memang ada dan tombolnya sama dengan yang disebut tip", () => {
    const berlapisan = TIPS.filter((t) => t.aksi && "lapisan" in t.aksi);
    expect(berlapisan.length).toBeGreaterThanOrEqual(3);
    for (const t of berlapisan) {
      const id = lapisanAksi(t.aksi);
      expect(id, t.kunci).not.toBeNull();
      expect(LAPISAN.find((l) => l.id === id)?.tombol, t.kunci).toBe(t.tombol);
    }
  });

  it("sebagian besar tip bisa langsung dicoba", () => {
    expect(TIPS.filter((t) => t.aksi).length).toBeGreaterThanOrEqual(TIPS.length / 2);
  });

  it("lapisanAksi hanya untuk aksi lapisan yang sah", () => {
    expect(lapisanAksi(undefined)).toBeNull();
    expect(lapisanAksi({ perintah: "tour" })).toBeNull();
    expect(lapisanAksi({ panel: "cari" })).toBeNull();
    expect(lapisanAksi({ lapisan: "tidak-ada" as LayerId })).toBeNull();
    expect(lapisanAksi({ lapisan: "zee" })).toBe("zee");
  });
});

describe("tip cara mengutip", () => {
  it("mengarah ke panel data dan menyebut .bib di kedua bahasa", () => {
    const tip = TIPS.find((t) => t.kunci === "kutip");
    expect(tip?.aksi).toEqual({ panel: "data" });
    expect(tip?.teks.id).toContain(".bib");
    expect(tip?.teks.en).toContain(".bib");
  });
});

describe("tip apa yang berubah", () => {
  it("membuka panel data dan menyebut tombol D di kedua bahasa", () => {
    const tip = TIPS.find((t) => t.kunci === "berubah");
    expect(tip?.aksi).toEqual({ panel: "data" });
    expect(tip?.tombol).toBe("D");
    expect(tip?.teks.id).toContain("Apa yang berubah");
    expect(tip?.teks.en).toContain("What changed");
    expect(new Set(TIPS.map((t) => t.kunci)).size).toBe(TIPS.length);
  });
});
