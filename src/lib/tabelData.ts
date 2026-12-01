/**
 * Hitungan kecil untuk panel Data & budget: perubahan anggaran, peringkat kawasan, dan ringkasan alutsista.
 * Fungsi murni tanpa React supaya bisa diuji dengan vitest.
 */

export interface BarisAnggaran {
  tahun: number;
  rp_triliun: number;
  keyakinan?: string;
}

export interface PerubahanTahun {
  tahun: number;
  /** Persen perubahan dari tahun tepat sebelumnya; null untuk tahun pertama atau tahun yang bolong. */
  persen: number | null;
}

/** Perubahan pagu dari tahun sebelumnya (persen). Hanya tahun yang tepat berurutan yang dibandingkan. */
export function perubahanTahunan(data: BarisAnggaran[]): PerubahanTahun[] {
  const urut = data.filter((d) => Number.isFinite(d.tahun) && Number.isFinite(d.rp_triliun)).sort((a, b) => a.tahun - b.tahun);
  return urut.map((d, i) => {
    const lalu = urut[i - 1];
    const sah = lalu && lalu.tahun === d.tahun - 1 && lalu.rp_triliun > 0;
    return { tahun: d.tahun, persen: sah ? (d.rp_triliun / lalu.rp_triliun - 1) * 100 : null };
  });
}

/** Tahun dengan kenaikan dan penurunan terbesar, atau null kalau tidak ada yang naik/turun. */
export function lonjakanTerbesar(data: BarisAnggaran[]): { naik: PerubahanTahun | null; turun: PerubahanTahun | null } {
  const ada = perubahanTahunan(data).filter((p): p is PerubahanTahun & { persen: number } => p.persen != null);
  const naik = ada.filter((p) => p.persen > 0).sort((a, b) => b.persen - a.persen || a.tahun - b.tahun)[0] ?? null;
  const turun = ada.filter((p) => p.persen < 0).sort((a, b) => a.persen - b.persen || a.tahun - b.tahun)[0] ?? null;
  return { naik, turun };
}
