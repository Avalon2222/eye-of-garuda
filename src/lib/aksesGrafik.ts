/**
 * Aksesibilitas grafik di panel Data & budget: teks alternatif untuk pembaca layar, label per batang, dan
 * versi tabel dari grafik. Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

import { formatAngka, terjemah, type Lang } from "./i18n";
import { perubahanTahunan, type BarisAnggaran } from "./tabelData";

export interface BarisAnggaranGrafik extends BarisAnggaran {
  keyakinan?: string;
  persen_pdb?: number | null;
}

function rp(n: number, lang: Lang): string {
  return formatAngka(n, lang, 1);
}

/**
 * Teks alternatif grafik anggaran: rentang tahun, pagu tertinggi dan terendah, serta berapa tahun yang
 * masih berupa perkiraan (batang kuning). Urutan input tidak berpengaruh.
 */
export function deskripsiAnggaran(data: BarisAnggaranGrafik[], lang: Lang): string {
  const ada = data.filter((d) => Number.isFinite(d.tahun) && Number.isFinite(d.rp_triliun));
  if (ada.length === 0) return terjemah(lang, "alt_empty");
  const urut = [...ada].sort((a, b) => a.tahun - b.tahun);
  const maks = urut.reduce((a, b) => (b.rp_triliun > a.rp_triliun ? b : a));
  const min = urut.reduce((a, b) => (b.rp_triliun < a.rp_triliun ? b : a));
  const teks = terjemah(lang, "alt_budget", {
    dari: urut[0].tahun,
    sampai: urut[urut.length - 1].tahun,
    n: urut.length,
    maks: rp(maks.rp_triliun, lang),
    tmaks: maks.tahun,
    min: rp(min.rp_triliun, lang),
    tmin: min.tahun,
  });
  const rendah = urut.filter((d) => d.keyakinan === "rendah").length;
  return rendah > 0 ? `${teks} ${terjemah(lang, "alt_budget_low", { n: rendah })}` : teks;
}

/** Persen dengan tanda: "+12,5%" / "-3,0%" sesuai bahasa. */
export function persenBertanda(n: number, lang: Lang): string {
  return `${n > 0 ? "+" : ""}${formatAngka(n, lang, 1)}%`;
}

/**
 * Label satu batang anggaran untuk tooltip dan pembaca layar, misalnya "2021: Rp 137,3 T · +16,5% dari 2020".
 * Perubahan tahunan dilewati kalau tahun sebelumnya tidak ada (null/undefined).
 */
export function labelBatangAnggaran(d: BarisAnggaran, persen: number | null | undefined, lang: Lang): string {
  const nilai = `${d.tahun}: Rp ${rp(d.rp_triliun, lang)} T`;
  if (persen == null || !Number.isFinite(persen)) return nilai;
  return `${nilai} · ${terjemah(lang, "data_budget_yoy", { pct: persenBertanda(persen, lang), tahun: d.tahun - 1 })}`;
}

export interface BarisTabelAnggaran {
  tahun: number;
  pagu: string;
  pdb: string;
  perubahan: string;
  /** true untuk tahun yang angkanya masih perkiraan (batang kuning di grafik). */
  perkiraan: boolean;
}

/** Versi tabel dari grafik anggaran, sudah diformat sesuai bahasa dan diurutkan menurut tahun. */
export function barisTabelAnggaran(data: BarisAnggaranGrafik[], lang: Lang): BarisTabelAnggaran[] {
  const yoy = new Map(perubahanTahunan(data).map((p) => [p.tahun, p.persen]));
  return [...data]
    .filter((d) => Number.isFinite(d.tahun) && Number.isFinite(d.rp_triliun))
    .sort((a, b) => a.tahun - b.tahun)
    .map((d) => {
      const p = yoy.get(d.tahun);
      return {
        tahun: d.tahun,
        pagu: `Rp ${rp(d.rp_triliun, lang)} T`,
        pdb: d.persen_pdb == null || !Number.isFinite(d.persen_pdb) ? "–" : `${formatAngka(d.persen_pdb, lang, 1)}%`,
        perubahan: p == null || !Number.isFinite(p) ? "–" : persenBertanda(p, lang),
        perkiraan: d.keyakinan === "rendah",
      };
    });
}
