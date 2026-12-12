"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Download } from "lucide-react";
import type { DataSipri } from "@/lib/analisis";
import { unduhTeks } from "@/lib/ekspor";
import { formatAngka, terjemah, type Lang } from "@/lib/i18n";
import { bandingkanPeriode, barisTampil, csvPeriode, labelRentang, namaPemasok, pemisahBawaan, rentangDariPemisah, tahunTersedia, teksPeriode, teksPersen, teksSelisih } from "@/lib/periode";

const KOTAK = "border border-white/10 bg-transparent px-1.5 py-0.5 text-[11px] text-text outline-none focus:border-accent/60";

function Pangsa({ nilai }: { nilai: number | null }) {
  if (nilai == null) return null;
  return <span className="ml-1 text-[9.5px] text-dim">{Math.round(nilai)}%</span>;
}

/**
 * Bagian "Bandingkan dua periode" di panel data: deret impor senjata SIPRI dibagi di satu tahun pemisah, lalu total dan
 * tiap pemasok ditampilkan untuk periode A dan B. `awal` mengisi data tanpa mengambil dari jaringan (dipakai tes).
 */
export default function BandingPeriode({ lang, awal, pemisahAwal }: { lang: Lang; awal?: DataSipri | null; pemisahAwal?: number }) {
  const [data, setData] = useState<DataSipri | null>(awal ?? null);
  const [pemisah, setPemisah] = useState<number | null>(pemisahAwal ?? null);
  useEffect(() => {
    if (awal !== undefined) return;
    let aktif = true;
    fetch("/data/sipri.json")
      .then((r) => (r.ok ? (r.json() as Promise<DataSipri>) : null))
      .then((d) => {
        if (aktif && d) setData(d);
      })
      .catch(() => undefined);
    return () => {
      aktif = false;
    };
  }, [awal]);
  if (!data) return null;
  const tahun = tahunTersedia(data);
  const terpilih = pemisah ?? pemisahBawaan(tahun);
  const rentang = terpilih == null ? null : rentangDariPemisah(tahun, terpilih);
  const hasil = rentang ? bandingkanPeriode(data, rentang[0], rentang[1]) : null;
  if (!hasil) return null;
  const warna = (v: number) => (v > 0 ? "text-emerald-300" : v < 0 ? "text-amber-300" : "text-muted");
  const labelA = labelRentang(hasil.a);
  const labelB = labelRentang(hasil.b);
  return (
    <section data-testid="bandingkan-periode">
      <div className="label-kecil mb-1 mt-4">{terjemah(lang, "period_title")}</div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <label htmlFor="periode-pemisah">{terjemah(lang, "period_split")}</label>
        <select id="periode-pemisah" value={terpilih ?? ""} onChange={(e: ChangeEvent<HTMLSelectElement>) => setPemisah(Number(e.target.value))} className={KOTAK}>
          {tahun.slice(1).map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <span className="text-dim">
          A {labelA} · B {labelB}
        </span>
      </div>
      <table className="w-full text-[11px]">
        <thead className="text-dim">
          <tr>
            <th scope="col" className="py-1 pr-3 text-left font-normal">{terjemah(lang, "period_supplier")}</th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">{labelA}</th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">{labelB}</th>
            <th scope="col" className="py-1 pr-3 text-right font-normal">{terjemah(lang, "period_delta")}</th>
            <th scope="col" className="py-1 text-right font-normal">{terjemah(lang, "period_pct")}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-white/10 text-text">
            <td className="py-1 pr-3">{terjemah(lang, "period_total")}</td>
            <td className="py-1 pr-3 text-right tabular-nums">{formatAngka(hasil.totalA, lang)}</td>
            <td className="py-1 pr-3 text-right tabular-nums">{formatAngka(hasil.totalB, lang)}</td>
            <td className={`py-1 pr-3 text-right tabular-nums ${warna(hasil.selisih)}`}>{teksSelisih(hasil.selisih, lang)}</td>
            <td className={`py-1 text-right tabular-nums ${warna(hasil.selisih)}`}>{teksPersen(hasil.persen, lang)}</td>
          </tr>
          {barisTampil(hasil, lang).map((r) => (
            <tr key={r.negara} className="border-t border-white/5">
              <td className="py-1 pr-3 text-muted">{namaPemasok(r, lang)}</td>
              <td className="py-1 pr-3 text-right tabular-nums text-text">
                {formatAngka(r.a, lang)}
                <Pangsa nilai={r.pangsaA} />
              </td>
              <td className="py-1 pr-3 text-right tabular-nums text-text">
                {formatAngka(r.b, lang)}
                <Pangsa nilai={r.pangsaB} />
              </td>
              <td className={`py-1 pr-3 text-right tabular-nums ${warna(r.selisih)}`}>{teksSelisih(r.selisih, lang)}</td>
              <td className={`py-1 text-right tabular-nums ${warna(r.selisih)}`}>{teksPersen(r.persen, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Ringkasan ikut dibacakan pembaca layar saat tahun pemisah diganti. */}
      <p className="sr-only" aria-live="polite">
        {teksPeriode(hasil, lang)}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="text-[9.5px] text-dim">{terjemah(lang, "period_note")}</div>
        <button
          type="button"
          className="flex items-center gap-1 border border-white/10 px-2 py-0.5 text-[10px] text-muted hover:text-text"
          onClick={() => {
            const { nama, isi } = csvPeriode(hasil, lang);
            unduhTeks(isi, nama, "text/csv");
          }}
        >
          <Download size={12} /> {terjemah(lang, "period_csv")}
        </button>
      </div>
    </section>
  );
}
