/**
 * Aksesibilitas grafik di panel Data & budget: teks alternatif untuk pembaca layar, label per batang, dan
 * versi tabel dari grafik. Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

import { formatAngka, terjemah, type Lang } from "./i18n";
import { type BarisAnggaran } from "./tabelData";

export interface BarisAnggaranGrafik extends BarisAnggaran {
  keyakinan?: string;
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
