"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Download } from "lucide-react";
import { unduhTeks } from "@/lib/ekspor";
import { formatAngka, terjemah, type Lang } from "@/lib/i18n";
import { labelSumber, N_BAWAAN, PILIHAN_N, SUMBER_BAWAAN, SUMBER_KLASEMEN, susunKlasemen, teksKlasemen, teksPangsa, type KoleksiKlasemen } from "@/lib/klasemen";
import { csvKlasemen } from "@/lib/klasemen";

const KOTAK = "border border-white/10 bg-transparent px-1.5 py-0.5 text-[11px] text-text outline-none focus:border-accent/60";

/** Lebar batang pangsa dalam piksel: 60 px untuk 100 %, minimal 2 px supaya kelompok kecil tetap kelihatan. */
export function lebarBatang(pangsa: number | null): number {
  if (pangsa == null || !Number.isFinite(pangsa) || pangsa <= 0) return 0;
  return Math.max(2, Math.round(pangsa * 0.6));
}

/**
 * Bagian "Klasemen lapisan" di panel data: fitur satu lapisan dikelompokkan (markas TNI per provinsi, pangkalan asing
 * per negara operator, ...) lalu diurutkan dengan peringkat kompetisi dan pangsa. `awal` mengisi data per berkas tanpa
 * mengambil dari jaringan (dipakai tes).
 */
export default function KlasemenLapisan({ lang, awal, sumberAwal, nAwal }: { lang: Lang; awal?: Record<string, KoleksiKlasemen> | null; sumberAwal?: string; nAwal?: number }) {
  const [kunci, setKunci] = useState(sumberAwal ?? SUMBER_BAWAAN.kunci);
  const [n, setN] = useState(nAwal ?? N_BAWAAN);
  const [data, setData] = useState<Record<string, KoleksiKlasemen>>(awal ?? {});
  const sumber = SUMBER_KLASEMEN.find((s) => s.kunci === kunci) ?? SUMBER_BAWAAN;
  const berkas = sumber.berkas;
  const sudahAda = Boolean(data[berkas]);
  useEffect(() => {
    if (awal !== undefined || sudahAda) return;
    let aktif = true;
    fetch(`/data/${berkas}`)
      .then((r) => (r.ok ? (r.json() as Promise<KoleksiKlasemen>) : null))
      .then((d) => {
        if (aktif && d) setData((lama) => ({ ...lama, [berkas]: d }));
      })
      .catch(() => undefined);
    return () => {
      aktif = false;
    };
  }, [awal, berkas, sudahAda]);
  const koleksi = data[berkas];
  if (!koleksi) return null;
  const hasil = susunKlasemen(koleksi, sumber, n);
  return (
    <section data-testid="klasemen-lapisan">
      <div className="label-kecil mb-1 mt-4">{terjemah(lang, "rank_title")}</div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <label htmlFor="klasemen-sumber">{terjemah(lang, "rank_source")}</label>
        <select id="klasemen-sumber" value={sumber.kunci} onChange={(e: ChangeEvent<HTMLSelectElement>) => setKunci(e.target.value)} className={KOTAK}>
          {SUMBER_KLASEMEN.map((s) => (
            <option key={s.kunci} value={s.kunci}>
              {labelSumber(s, lang)}
            </option>
          ))}
        </select>
        <label htmlFor="klasemen-n">{terjemah(lang, "rank_show")}</label>
        <select id="klasemen-n" value={n} onChange={(e: ChangeEvent<HTMLSelectElement>) => setN(Number(e.target.value))} className={KOTAK}>
          {PILIHAN_N.map((p) => (
            <option key={p} value={p}>
              {terjemah(lang, "rank_top", { n: p })}
            </option>
          ))}
        </select>
      </div>
      {!hasil.baris.length && <p className="text-[11px] text-dim">{terjemah(lang, "rank_empty")}</p>}
      {hasil.baris.length > 0 && (
        <table className="w-full text-[11px]">
          <thead className="text-dim">
            <tr>
              <th scope="col" className="py-1 pr-2 text-right font-normal">#</th>
              <th scope="col" className="py-1 pr-3 text-left font-normal">{terjemah(lang, "rank_col_name")}</th>
              <th scope="col" className="py-1 pr-3 text-right font-normal">{terjemah(lang, "rank_col_value")}</th>
              <th scope="col" className="py-1 text-right font-normal">{terjemah(lang, "rank_col_share")}</th>
            </tr>
          </thead>
          <tbody>
            {hasil.baris.map((r) => (
              <tr key={r.nama} className="border-t border-white/5">
                <td className="py-1 pr-2 text-right tabular-nums text-dim">{r.peringkat}</td>
                <td className="py-1 pr-3 text-text">{r.nama}</td>
                <td className="py-1 pr-3 text-right tabular-nums text-text">{formatAngka(r.nilai, lang)}</td>
                <td className="py-1 text-right tabular-nums text-muted">
                  <span className="mr-1 inline-block h-1.5 bg-accent/60 align-middle" style={{ width: `${lebarBatang(r.pangsa)}px` }} aria-hidden="true" />
                  {teksPangsa(r.pangsa, lang)}
                </td>
              </tr>
            ))}
            {hasil.sisa && (
              <tr className="border-t border-white/10 text-dim">
                <td className="py-1 pr-2 text-right">–</td>
                <td className="py-1 pr-3">{terjemah(lang, "rank_others", { n: hasil.sisa.kelompok })}</td>
                <td className="py-1 pr-3 text-right tabular-nums">{formatAngka(hasil.sisa.nilai, lang)}</td>
                <td className="py-1 text-right tabular-nums">{teksPangsa(hasil.sisa.pangsa, lang)}</td>
              </tr>
            )}
            <tr className="border-t border-white/10 text-text">
              <td className="py-1 pr-2" />
              <td className="py-1 pr-3">{terjemah(lang, "rank_total")}</td>
              <td className="py-1 pr-3 text-right tabular-nums">{formatAngka(hasil.total, lang)}</td>
              <td className="py-1 text-right tabular-nums">{teksPangsa(100, lang)}</td>
            </tr>
          </tbody>
        </table>
      )}
      {/* Ringkasan ikut dibacakan pembaca layar saat sumber atau N diganti. */}
      <p className="sr-only" aria-live="polite">
        {teksKlasemen(hasil, lang)}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="text-[9.5px] text-dim">
          {terjemah(lang, "rank_note")}
          {hasil.kosong > 0 && ` ${terjemah(lang, "rank_skipped", { n: hasil.kosong, properti: sumber.properti })}`}
        </div>
        <button
          type="button"
          className="flex items-center gap-1 border border-white/10 px-2 py-0.5 text-[10px] text-muted hover:text-text"
          onClick={() => {
            const { nama, isi } = csvKlasemen(hasil, lang);
            unduhTeks(isi, nama, "text/csv");
          }}
        >
          <Download size={12} /> {terjemah(lang, "rank_csv")}
        </button>
      </div>
    </section>
  );
}
