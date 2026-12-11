"use client";

import { useState, type ChangeEvent } from "react";
import { Download } from "lucide-react";
import { unduhTeks } from "@/lib/ekspor";
import { formatAngka, terjemah, type Lang } from "@/lib/i18n";
import { kamusCsv, kamusMarkdown, kamusSemua, labelJenis, labelTabel, NAMA_BERKAS_KAMUS, teksKamus, teksRentang, teksRingkasan, type Baris, type KunciTabel } from "@/lib/kamusData";

const KOTAK = "border border-white/10 bg-transparent px-1.5 py-0.5 text-[11px] text-text outline-none focus:border-accent/60";

/**
 * Bagian "Kamus data" di panel data: pilih tabel, lalu setiap kolomnya dijelaskan (jenis, terisi, unik, rentang,
 * contoh). Seluruh kamus bisa diunduh sebagai Markdown atau CSV. `awal` memilih tabel yang tampil pertama.
 */
export default function KamusData({ data, lang, awal }: { data: Partial<Record<KunciTabel, Baris[]>> | null; lang: Lang; awal?: KunciTabel }) {
  const kamus = kamusSemua(data);
  const [pilihan, setPilihan] = useState<KunciTabel | null>(awal ?? null);
  if (kamus.length === 0) return null;
  const aktif = kamus.find((k) => k.kunci === pilihan) ?? kamus[0];
  const pilih = (e: ChangeEvent<HTMLSelectElement>) => setPilihan(e.target.value as KunciTabel);
  return (
    <section data-testid="kamus-data">
      <div className="label-kecil mb-1 mt-4">{terjemah(lang, "dict_title")}</div>
      <p className="mb-2 text-[10px] text-muted">{terjemah(lang, "dict_note")}</p>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <select aria-label={terjemah(lang, "dict_table")} value={aktif.kunci} onChange={pilih} className={KOTAK}>
          {kamus.map((k) => (
            <option key={k.kunci} value={k.kunci}>
              {labelTabel(k.kunci, lang)}
            </option>
          ))}
        </select>
        <span className="text-[10px] text-dim tabular-nums">{terjemah(lang, "dict_rows", { n: formatAngka(aktif.baris, lang), k: aktif.kolom.length })}</span>
      </div>
      <table className="w-full text-[11px]">
        <thead className="text-dim">
          <tr>
            <th scope="col" className="py-1 pr-3 text-left font-normal">{terjemah(lang, "dict_col_name")}</th>
            <th scope="col" className="py-1 pr-3 text-left font-normal">{terjemah(lang, "dict_col_type")}</th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">{terjemah(lang, "dict_col_filled")}</th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">{terjemah(lang, "dict_col_unique")}</th>
            <th scope="col" className="hidden py-1 pr-3 text-left font-normal sm:table-cell">{terjemah(lang, "dict_col_range")}</th>
            <th scope="col" className="hidden py-1 text-left font-normal sm:table-cell">{terjemah(lang, "dict_col_examples")}</th>
          </tr>
        </thead>
        <tbody>
          {aktif.kolom.map((k) => (
            <tr key={k.nama} className="border-t border-white/5">
              <th scope="row" className="py-1 pr-3 text-left font-normal text-text">
                {k.nama}
                <span className="block text-[10px] text-muted sm:hidden">{k.contoh.join(" · ")}</span>
              </th>
              <td className="py-1 pr-3 text-muted">{labelJenis(k.jenis, lang)}</td>
              <td className={`py-1 pr-3 text-right tabular-nums ${k.kosong ? "text-amber-300" : "text-text"}`}>{formatAngka(k.terisi, lang)}</td>
              <td className="py-1 pr-3 text-right tabular-nums text-text">{formatAngka(k.unik, lang)}</td>
              <td className="hidden py-1 pr-3 tabular-nums text-muted sm:table-cell">{teksRentang(k, lang)}</td>
              <td className="hidden py-1 text-muted sm:table-cell">{k.contoh.join(" · ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Tabel yang baru dipilih ikut dibacakan pembaca layar. */}
      <p className="sr-only" aria-live="polite">
        {teksKamus(aktif, lang)}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="text-[9.5px] text-dim">{teksRingkasan(kamus, lang)}</div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="flex items-center gap-1 border border-white/10 px-2 py-0.5 text-[10px] text-muted hover:text-text"
            onClick={() => unduhTeks(kamusMarkdown(kamus, lang), NAMA_BERKAS_KAMUS.md)}
          >
            <Download size={12} /> {terjemah(lang, "dict_md")}
          </button>
          <button
            type="button"
            className="flex items-center gap-1 border border-white/10 px-2 py-0.5 text-[10px] text-muted hover:text-text"
            onClick={() => unduhTeks(kamusCsv(kamus, lang), NAMA_BERKAS_KAMUS.csv, "text/csv")}
          >
            <Download size={12} /> {terjemah(lang, "dict_csv")}
          </button>
        </div>
      </div>
    </section>
  );
}
