import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HelpOverlay from "@/components/HelpOverlay";
import { terjemah } from "@/lib/i18n";
import { TIPS, tipHariIni } from "@/lib/tips";

/** Teks seperti yang ditulis React ke HTML (tanda kutip dan & di-escape). */
function html(teks: string): string {
  return teks.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function bantuan(lang: "id" | "en", onCobaTip?: () => void): string {
  return renderToStaticMarkup(createElement(HelpOverlay, { lang, onTutup: () => {}, onCobaTip }));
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
    const isi = bantuan("id");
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
});
