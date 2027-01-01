import { describe, expect, it } from "vitest";
import type { Map as MapLibre } from "maplibre-gl";
import { buatProyektor, kameraDariMatriks, pasangPenangkapMatriks, proyeksi, titikKosong } from "@/lib/kanvas/proyeksi";

/** Matriks perspektif kolom-mayor untuk kamera di (0, 0, jarak) yang memandang pusat bumi. */
function matriksKamera(jarak: number): number[] {
  const f = 1 / Math.tan((36.87 * Math.PI) / 360);
  const dekat = 0.01;
  const jauh = 100;
  const a = (jauh + dekat) / (dekat - jauh);
  const b = (2 * jauh * dekat) / (dekat - jauh);
  return [f, 0, 0, 0, 0, f, 0, 0, 0, 0, a, -1, 0, 0, -a * jarak + b, jarak];
}

/** Peta tiruan: hanya bagian yang dipakai proyektor. `gambar()` meniru satu frame MapLibre. */
function petaTiruan(transisi = 1) {
  let render: ((gl: unknown, a: unknown) => void) | null = null;
  const map = {
    getProjection: () => ({ type: "globe" }),
    getLayer: () => undefined,
    addLayer: (l: { render: (gl: unknown, a: unknown) => void }) => {
      render = l.render;
    },
    project: () => ({ x: 7, y: 7 }),
  } as unknown as MapLibre;
  return { map, gambar: () => render?.(null, { defaultProjectionData: { mainMatrix: matriksKamera(3), projectionTransition: transisi } }) };
}

describe("proyeksi globe di kanvas", () => {
  it("menemukan posisi kamera dari matriksnya", () => {
    const cam = kameraDariMatriks(matriksKamera(3))!;
    expect(cam[0]).toBeCloseTo(0, 9);
    expect(cam[1]).toBeCloseTo(0, 9);
    expect(cam[2]).toBeCloseTo(3, 9);
    expect(kameraDariMatriks(new Array(16).fill(0))).toBeNull();
  });

  it("menyembunyikan satelit di balik bumi", () => {
    const { map, gambar } = petaTiruan();
    pasangPenangkapMatriks(map);
    gambar();
    const p = buatProyektor(map, 800, 600)!;
    const t = titikKosong();
    expect(p.globe).toBe(true);
    proyeksi(p, 0, 0, 500, t);
    expect(t).toMatchObject({ x: 400, y: 300, terlihat: true });
    proyeksi(p, 180, 0, 500, t);
    expect(t.terlihat).toBe(false);
  });

  it("tidak menebak mercator sebelum matriks globe tersedia", () => {
    const { map, gambar } = petaTiruan();
    expect(buatProyektor(map, 800, 600)).toBeNull();
    pasangPenangkapMatriks(map);
    expect(buatProyektor(map, 800, 600)).toBeNull();
    gambar();
    expect(buatProyektor(map, 800, 600)).not.toBeNull();
  });

  it("memakai mercator saat peta sudah beralih dari globe di zoom dekat", () => {
    const { map, gambar } = petaTiruan(0);
    pasangPenangkapMatriks(map);
    gambar();
    expect(buatProyektor(map, 800, 600)!.globe).toBe(false);
  });
});
