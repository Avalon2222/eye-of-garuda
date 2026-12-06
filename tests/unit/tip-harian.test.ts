import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HelpOverlay from "@/components/HelpOverlay";
import KartuTip from "@/components/KartuTip";
import { terjemah } from "@/lib/i18n";
import { LAPISAN } from "@/lib/layers";
import { PINTASAN_TEKS } from "@/lib/pengetahuan";
import { TIPS, tipHariIni } from "@/lib/tips";

/** Teks seperti yang ditulis React ke HTML (tanda kutip dan & di-escape). */
function html(teks: string): string {
  return teks.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function bantuan(lang: "id" | "en", onCobaTip?: () => void): string {
  return renderToStaticMarkup(createElement(HelpOverlay, { lang, onTutup: () => {}, onCobaTip }));
}

/** Bagian kartu tip hari ini saja (tanpa daftar semua tip di bawahnya). */
function kartu(isi: string): string {
  return isi.slice(isi.indexOf('data-testid="tip-harian"'), isi.indexOf('data-testid="semua-tip"'));
}

/** Pukul 12.00 WIB pada hari yang tip hariannya adalah `kunci`. */
function siangUntuk(kunci: string): number {
  const i = TIPS.findIndex((t) => t.kunci === kunci);
  const dasar = 20_000;
  const hari = dasar - (dasar % TIPS.length) + i;
  return hari * 86_400_000 + 5 * 3_600_000;
}

describe("tip harian di panel bantuan", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2026, 11, 6, 5)));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("menampilkan tip hari ini beserta nomornya", () => {
    const tip = tipHariIni();
    expect(tip).not.toBeNull();
    const isi = bantuan("id");
    expect(isi).toContain('data-testid="tip-harian"');
    expect(isi).toContain(html(tip!.teks.id));
    const nomor = TIPS.indexOf(tip!) + 1;
    expect(isi).toContain(html(terjemah("id", "tip_count", { n: nomor, total: TIPS.length })));
  });

  it("ikut bahasa aktif", () => {
    const isi = bantuan("en");
    expect(isi).toContain(html(tipHariIni()!.teks.en));
    expect(isi).toContain(terjemah("en", "tip_next"));
  });

  it("besok tipnya lain", () => {
    const kemarin = tipHariIni()!;
    vi.setSystemTime(new Date(Date.UTC(2026, 11, 7, 5)));
    const isi = kartu(bantuan("id"));
    expect(isi).not.toContain(html(kemarin.teks.id));
    expect(isi).toContain(html(tipHariIni()!.teks.id));
  });

  it("tombol Coba sekarang hanya untuk tip yang punya aksi", () => {
    vi.setSystemTime(siangUntuk("cari"));
    expect(tipHariIni()?.kunci).toBe("cari");
    expect(bantuan("id", () => {})).toContain(terjemah("id", "tip_try"));
    expect(bantuan("id")).not.toContain(terjemah("id", "tip_try"));
    vi.setSystemTime(siangUntuk("tautan"));
    expect(tipHariIni()?.kunci).toBe("tautan");
    expect(bantuan("id", () => {})).not.toContain(terjemah("id", "tip_try"));
  });

  it("daftar semua tip lengkap di bawah tip hari ini", () => {
    const isi = bantuan("en");
    expect(isi).toContain('data-testid="semua-tip"');
    expect(isi).toContain(terjemah("en", "tip_all", { n: TIPS.length }));
    for (const t of TIPS) expect(isi, t.kunci).toContain(html(t.teks.en));
    expect(isi.match(/aria-current="true"/g)).toHaveLength(1);
  });
});

describe("tombol yang disebut tip", () => {
  it("memang pintasan konsol atau tombol lapisan", () => {
    const pintasan = new Set(PINTASAN_TEKS.map(([k]) => k));
    const lapisan = new Set(LAPISAN.map((l) => l.tombol));
    for (const t of TIPS) {
      if (!t.tombol) continue;
      expect(pintasan.has(t.tombol) || lapisan.has(t.tombol), `${t.kunci}: ${t.tombol}`).toBe(true);
    }
  });
});

describe("kartu tip mengambang (tombol I)", () => {
  it("punya tombol tutup tanpa daftar semua tip", () => {
    const isi = renderToStaticMarkup(createElement(KartuTip, { lang: "id", onTutup: () => {} }));
    expect(isi).toContain('data-testid="tip-harian"');
    expect(isi).toContain(`aria-label="${terjemah("id", "close")}"`);
    expect(isi).not.toContain('data-testid="semua-tip"');
  });

  it("pintasan I tercatat di bantuan dan di pengetahuan Garuda AI", () => {
    expect(PINTASAN_TEKS.some(([k, v]) => k === "I" && v.includes("tip"))).toBe(true);
    const isi = bantuan("en");
    expect(isi).toContain(terjemah("en", "help_i"));
    expect(isi).toContain('<span class="kbd">I</span>');
  });
});
