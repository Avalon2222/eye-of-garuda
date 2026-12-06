"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Lightbulb, X } from "lucide-react";
import { terjemah, type Lang } from "@/lib/i18n";
import { geserTip, indeksTipHariIni, teksTip, TIPS, type AksiTip } from "@/lib/tips";

/**
 * Kartu tip harian. Dipakai di panel bantuan (dengan daftar semua tip) dan sebagai kartu mengambang
 * lewat tombol I (dengan tombol tutup).
 */
export default function KartuTip({
  lang,
  onCobaTip,
  onTutup,
  daftar = false,
}: {
  lang: Lang;
  /** Jalankan fitur yang dibahas tip ("Coba sekarang"). */
  onCobaTip?: (aksi: AksiTip) => void;
  /** Kalau ada, kartu punya tombol tutup. */
  onTutup?: () => void;
  /** Tampilkan daftar semua tip di bawah kartu. */
  daftar?: boolean;
}) {
  // mulai dari tip hari ini (tanggal WIB), tombol panah menggilir ke tip lain
  const [noTip, setNoTip] = useState(() => indeksTipHariIni());
  const tip = TIPS[noTip];
  if (!tip) return null;
  return (
    <section className={`border border-gold/25 bg-gold/5 px-3 py-2 ${onTutup ? "" : "mt-3"}`} data-testid="tip-harian" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <div className="label-kecil flex items-center gap-1.5 text-gold">
          <Lightbulb size={12} aria-hidden /> {terjemah(lang, "tip_title")}
        </div>
        <div className="flex items-center gap-1 text-[10.5px] text-dim">
          <button type="button" className="tombol-ikon !h-6 !w-6 !border-0" onClick={() => setNoTip((i) => geserTip(i, -1))} title={terjemah(lang, "tip_prev")} aria-label={terjemah(lang, "tip_prev")}>
            <ChevronLeft size={13} />
          </button>
          <span>{terjemah(lang, "tip_count", { n: noTip + 1, total: TIPS.length })}</span>
          <button type="button" className="tombol-ikon !h-6 !w-6 !border-0" onClick={() => setNoTip((i) => geserTip(i, 1))} title={terjemah(lang, "tip_next")} aria-label={terjemah(lang, "tip_next")}>
            <ChevronRight size={13} />
          </button>
          {onTutup && (
            <button type="button" className="tombol-ikon !h-6 !w-6 !border-0" onClick={onTutup} title={terjemah(lang, "close")} aria-label={terjemah(lang, "close")}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      <p className="mt-1 text-text">
        {tip.tombol && <span className="kbd mr-1.5">{tip.tombol}</span>}
        {teksTip(tip, lang)}
      </p>
      {tip.aksi && onCobaTip && (
        <button type="button" className="mt-1.5 flex items-center gap-1 border border-gold/30 px-2 py-0.5 text-[10.5px] text-gold hover:text-text" onClick={() => onCobaTip(tip.aksi!)}>
          {terjemah(lang, "tip_try")} <ChevronRight size={11} aria-hidden />
        </button>
      )}
      {daftar && (
        <details className="mt-1.5" data-testid="semua-tip">
          <summary className="cursor-pointer text-[10.5px] text-dim hover:text-text">{terjemah(lang, "tip_all", { n: TIPS.length })}</summary>
          <ol className="mt-1 space-y-1">
            {TIPS.map((t, i) => (
              <li key={t.kunci}>
                <button type="button" className={`w-full text-left text-[11px] hover:text-text ${i === noTip ? "text-text" : ""}`} aria-current={i === noTip ? "true" : undefined} onClick={() => setNoTip(i)}>
                  {t.tombol && <span className="kbd mr-1.5">{t.tombol}</span>}
                  {teksTip(t, lang)}
                </button>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
