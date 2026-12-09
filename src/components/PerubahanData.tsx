"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { unduhTeks } from "@/lib/ekspor";
import { formatAngka, terjemah, type Lang } from "@/lib/i18n";
import { waktuSah } from "@/lib/kesegaran";
import { ambilPerubahan, NAMA_BERKAS_PERUBAHAN, perubahanCsv, ringkasPerubahan, teksDelta, teksPerubahan, type Arah, type BarisPerubahan, type Hitungan } from "@/lib/perubahan";
import { formatTanggal } from "@/lib/waktu";

const WARNA_ARAH: Record<Arah, string> = {
  naik: "text-emerald-300",
  turun: "text-amber-300",
  sama: "text-muted",
  kosong: "text-rose-300",
};

function Nilai({ h, lang }: { h: Hitungan; lang: Lang }) {
  const d = waktuSah(h.waktu);
  return (
    <span className="tabular-nums">
      {h.nilai == null ? "?" : formatAngka(h.nilai, lang)}
      {d ? <span className="text-dim"> · {formatTanggal(d, lang)}</span> : null}
    </span>
  );
}

/**
 * Bagian "Apa yang berubah" di panel data: data live di cabang `data` dibanding salinan bawaan situs.
 * `awal` mengisi baris tanpa mengambil dari jaringan (dipakai tes).
 */
export default function PerubahanData({ lang, awal }: { lang: Lang; awal?: BarisPerubahan[] }) {
  const [baris, setBaris] = useState<BarisPerubahan[] | null>(awal ?? null);
  useEffect(() => {
    if (awal) return;
    let aktif = true;
    ambilPerubahan().then((b) => {
      if (aktif) setBaris(b);
    });
    return () => {
      aktif = false;
    };
  }, [awal]);
  if (!baris) return null;
  const { total, berubah } = ringkasPerubahan(baris);
  return (
    <section data-testid="apa-yang-berubah">
      <div className="label-kecil mb-1 mt-4">{terjemah(lang, "change_title")}</div>
      <p className="mb-2 text-[10px] text-muted">{terjemah(lang, "change_note")}</p>
      <p className={`mb-2 text-[11px] ${berubah ? "text-amber-300" : "text-emerald-300"}`}>
        {berubah ? terjemah(lang, "change_attention", { n: berubah, total }) : terjemah(lang, "change_ok", { total })}
      </p>
      <ul className="text-[10.5px]">
        {baris.map((b) => (
          <li key={b.sumber} className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-white/5 py-0.5 text-muted" aria-label={teksPerubahan(b, lang)}>
            <span className="text-text">{terjemah(lang, b.kunci)}</span>
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span>
                <span className="text-dim">{terjemah(lang, "change_bundled")} </span>
                <Nilai h={b.lama} lang={lang} />
              </span>
              <span aria-hidden="true">→</span>
              <span>
                <span className="text-dim">{terjemah(lang, "change_live")} </span>
                <Nilai h={b.baru} lang={lang} />
              </span>
              <span className={`tabular-nums ${WARNA_ARAH[b.arah]}`}>
                {teksDelta(b.delta, lang)} · {terjemah(lang, `change_${b.arah}`)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-2 flex items-center gap-1 border border-white/10 px-2 py-1 text-[10px] text-muted hover:text-text"
        onClick={() => unduhTeks(perubahanCsv(baris, lang), NAMA_BERKAS_PERUBAHAN, "text/csv")}
      >
        <Download size={12} /> {terjemah(lang, "change_csv")}
      </button>
    </section>
  );
}
