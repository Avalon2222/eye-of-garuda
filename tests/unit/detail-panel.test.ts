import { describe, expect, it } from "vitest";
import { barisUntuk } from "@/components/DetailPanel";
import { terjemah } from "@/lib/i18n";
import type { Pilihan } from "@/lib/types";

function pilih(lapisan: Pilihan["lapisan"], props: Record<string, unknown>): Pilihan {
  return { lapisan, lon: 106.8, lat: -6.2, props };
}

const nilai = (p: Pilihan, kunci: Parameters<typeof terjemah>[1]) =>
  barisUntuk(p, "id").baris.find(([k]) => k === terjemah("id", kunci))?.[1];

describe("baris detail bandara", () => {
  it("kelas dikenali, kelas kosong tidak dianggap militer", () => {
    expect(nilai(pilih("bandara", { nama: "Soekarno-Hatta", kelas: "besar" }), "airport_class")).toBe("Bandara besar");
    expect(nilai(pilih("bandara", { nama: "Halim", kelas: "militer" }), "airport_class")).toBe("Lapangan udara militer");
    expect(nilai(pilih("bandara", { nama: "Tanpa kelas" }), "airport_class")).toBe("");
  });
});

describe("baris detail satelit", () => {
  it("apogee/perigee memakai format Indonesia dan disembunyikan kalau salah satunya kosong", () => {
    expect(nilai(pilih("satelit", { nama: "S", apogee: 35793, perigee: 35779 }), "apogee_perigee")).toBe("35.793 / 35.779 km");
    expect(nilai(pilih("satelit", { nama: "S", apogee: 35793 }), "apogee_perigee")).toBe("");
  });
});
