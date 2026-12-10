"use client";

import { useState, type ChangeEvent } from "react";
import { ArrowLeftRight, Download } from "lucide-react";
import { bandingkanNegara, csvBanding, daftarNegara, labelMetrik, pasanganBawaan, teksBanding, teksNilai, teksRasio } from "@/lib/banding";
import { unduhTeks } from "@/lib/ekspor";
import { terjemah, type Lang } from "@/lib/i18n";
import type { BarisKawasan } from "@/lib/tabelData";

const KOTAK = "border border-white/10 bg-transparent px-1.5 py-0.5 text-[11px] text-text outline-none focus:border-accent/60";

/** Bagian "Bandingkan dua negara" di panel data: dua kotak pilihan, tabel empat metrik dengan rasio, dan unduhan CSV. */
export default function BandingNegara({ data, lang, awal }: { data: BarisKawasan[]; lang: Lang; awal?: [string, string] }) {
  const [pasangan, setPasangan] = useState<[string, string] | null>(() => awal ?? pasanganBawaan(data));
  if (!pasangan) return null;
  const [a, b] = pasangan;
  const hasil = bandingkanNegara(data, a, b);
  if (!hasil) return null;
  const negara = daftarNegara(data);
  const pilih = (sisi: 0 | 1) => (e: ChangeEvent<HTMLSelectElement>) => {
    const baru: [string, string] = [a, b];
    baru[sisi] = e.target.value;
    setPasangan(baru);
  };
  const warna = (unggul: "a" | "b" | "sama" | null, sisi: "a" | "b") => (unggul === sisi ? "text-accent" : "text-text");
  return (
    <section data-testid="bandingkan-negara">
      <div className="label-kecil mb-1 mt-4">{terjemah(lang, "compare_title")}</div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <select aria-label={terjemah(lang, "compare_first")} value={a} onChange={pilih(0)} className={KOTAK}>
          {negara.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="tombol-ikon !h-6 !w-6"
          title={terjemah(lang, "compare_swap")}
          aria-label={terjemah(lang, "compare_swap")}
          onClick={() => setPasangan([b, a])}
        >
          <ArrowLeftRight size={12} />
        </button>
        <select aria-label={terjemah(lang, "compare_second")} value={b} onChange={pilih(1)} className={KOTAK}>
          {negara.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <table className="w-full text-[11px]">
        <thead className="text-dim">
          <tr>
            <th scope="col" className="py-1 pr-3 text-left font-normal">{terjemah(lang, "compare_metric")}</th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">{hasil.a.negara}</th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">{hasil.b.negara}</th>
            <th scope="col" className="py-1 text-right font-normal">{terjemah(lang, "compare_ratio")}</th>
          </tr>
        </thead>
        <tbody>
          {hasil.baris.map((r) => (
            <tr key={r.metrik} className="border-t border-white/5">
              <td className="py-1 pr-3 text-muted">{labelMetrik(r.metrik, lang)}</td>
              <td className={`py-1 pr-3 text-right tabular-nums ${warna(r.unggul, "a")}`}>{teksNilai(r.a, r.metrik, lang)}</td>
              <td className={`py-1 pr-3 text-right tabular-nums ${warna(r.unggul, "b")}`}>{teksNilai(r.b, r.metrik, lang)}</td>
              <td className="py-1 text-right tabular-nums text-muted">{teksRasio(r.rasio, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Pasangan baru ikut dibacakan pembaca layar saat kotak pilihan diganti. */}
      <p className="sr-only" aria-live="polite">
        {teksBanding(hasil, lang)}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="text-[9.5px] text-dim">{terjemah(lang, "compare_note")}</div>
        <button
          type="button"
          className="flex items-center gap-1 border border-white/10 px-2 py-0.5 text-[10px] text-muted hover:text-text"
          onClick={() => {
            const { nama, isi } = csvBanding(hasil, lang);
            unduhTeks(isi, nama, "text/csv");
          }}
        >
          <Download size={12} /> {terjemah(lang, "compare_csv")}
        </button>
      </div>
    </section>
  );
}
