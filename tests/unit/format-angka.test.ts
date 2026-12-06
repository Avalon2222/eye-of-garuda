import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Hud from "@/components/Hud";
import LayerRail from "@/components/LayerRail";
import { formatAngka } from "@/lib/i18n";
import { LAPISAN } from "@/lib/layers";

const kosong = () => {};

function hud(lang: "id" | "en", jumlahEntitas: number): string {
  return renderToStaticMarkup(
    createElement(Hud, {
      lang, jumlahLapisanAktif: 3, jumlahLapisan: 16, jumlahEntitas, sat: false, datar: false, tourAktif: false,
      online: true, skenarioAktif: false, onToggleSat: kosong, onToggleDatar: kosong, onToggleLang: kosong,
      onCari: kosong, onBantuan: kosong, onTour: kosong, onBagikan: kosong, onData: kosong, onFullscreen: kosong,
      onReset: kosong, onSkenario: kosong, onLintasan: kosong,
    }),
  );
}

function rel(lang: "id" | "en", jumlah: Record<string, number>): string {
  const aktif = new Set(LAPISAN.map((l) => l.id));
  return renderToStaticMarkup(createElement(LayerRail, { lang, aktif, jumlah, onToggle: kosong, tersedia: aktif }));
}

describe("formatAngka", () => {
  it("pemisah ribuan dan desimal mengikuti bahasa", () => {
    expect(formatAngka(12345, "id")).toBe("12.345");
    expect(formatAngka(12345, "en")).toBe("12,345");
    expect(formatAngka(30.14, "id", 1)).toBe("30,1");
    expect(formatAngka(null, "id")).toBe("");
  });
});

describe("angka di HUD dan rel lapisan", () => {
  it("jumlah entitas di HUD memakai format bahasa aktif", () => {
    expect(hud("id", 12345)).toContain(">12.345<");
    expect(hud("en", 12345)).toContain(">12,345<");
  });

  it("jumlah objek per lapisan memakai format bahasa aktif", () => {
    const id = LAPISAN[0].id;
    expect(rel("id", { [id]: 4321 })).toContain(">4.321<");
    expect(rel("en", { [id]: 4321 })).toContain(">4,321<");
  });

  it("lapisan yang belum punya jumlah tetap tampil sebagai tanda pisah", () => {
    expect(rel("id", {})).toContain(">–<");
  });
});
