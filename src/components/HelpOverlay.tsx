"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, ClipboardCopy, Download, Lightbulb, X } from "lucide-react";
import { potongSorot } from "@/lib/cari";
import { unduhTeks } from "@/lib/ekspor";
import { cariIstilah, GLOSARIUM, glosariumMarkdown, namaBerkasGlosarium, lapisanIstilah, ringkasHasil, teksSalinIstilah, type EntriGlosarium } from "@/lib/glosarium";
import { terjemah, type Lang, type KunciKamus } from "@/lib/i18n";
import { LAPISAN, type LayerId } from "@/lib/layers";
import { geserTip, indeksTipHariIni, teksTip, TIPS, type AksiTip } from "@/lib/tips";
import { useFokusPanel } from "@/lib/useFokusPanel";
import Logo from "./Logo";

const PINTASAN: [string, KunciKamus][] = [
  ["Ctrl K", "help_k"],
  ["T", "help_t"],
  ["W", "help_w"],
  ["C", "help_c"],
  ["O", "help_o"],
  ["F", "help_f"],
  ["R", "help_r"],
  ["L", "help_l"],
  ["S", "help_s"],
  ["G", "help_g"],
  ["D", "help_d"],
  ["Esc", "help_esc"],
  ["?", "help_q"],
];

const SENTUH: [string, "help_touch_drag" | "help_touch_pinch" | "help_touch_tilt" | "help_touch_tap" | "help_touch_chips" | "help_touch_menu"][] = [
  ["☝", "help_touch_drag"],
  ["⤢", "help_touch_pinch"],
  ["⇕", "help_touch_tilt"],
  ["◉", "help_touch_tap"],
  ["⇆", "help_touch_chips"],
  ["⋮", "help_touch_menu"],
];

/** Teks dengan bagian yang cocok dengan kueri ditebalkan, sama seperti di palet pencarian. */
function Sorot({ teks, q }: { teks: string; q: string }) {
  return (
    <>
      {potongSorot(teks, q).map((p, i) =>
        p.cocok ? (
          <mark key={i} className="bg-transparent font-semibold text-accent">
            {p.teks}
          </mark>
        ) : (
          <span key={i}>{p.teks}</span>
        ),
      )}
    </>
  );
}

export default function HelpOverlay({
  lang,
  onTutup,
  tentang,
  onPanduan,
  onLapisan,
  onCobaTip,
}: {
  lang: Lang;
  onTutup: () => void;
  tentang?: boolean;
  onPanduan?: () => void;
  /** Nyalakan lapisan terkait istilah lalu tutup bantuan. */
  onLapisan?: (id: LayerId) => void;
  /** Jalankan aksi tip harian ("Coba sekarang") lalu tutup bantuan. */
  onCobaTip?: (aksi: AksiTip) => void;
}) {
  const panel = useFokusPanel<HTMLDivElement>({ jebak: true });
  const [kueri, setKueri] = useState("");
  const hasil = cariIstilah(kueri, lang);
  const [tersalin, setTersalin] = useState<string | null>(null);
  // tip harian: mulai dari tip hari ini (tanggal WIB), tombol panah menggilir ke tip lain
  const [noTip, setNoTip] = useState(() => indeksTipHariIni());
  const tip = TIPS[noTip];
  const salin = async (e: EntriGlosarium) => {
    try {
      await navigator.clipboard.writeText(teksSalinIstilah(e, lang));
      setTersalin(e.kunci);
      setTimeout(() => setTersalin((k) => (k === e.kunci ? null : k)), 1500);
    } catch {
      // clipboard bisa ditolak (http biasa, izin browser); tombol cukup tidak berubah
    }
  };
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 sm:p-3 sm:backdrop-blur-[2px]" onClick={onTutup}>
      <div ref={panel} tabIndex={-1} className="glass braket muncul lembar-hp flex w-[620px] max-w-full flex-col outline-none" role="dialog" aria-modal="true" aria-label={terjemah(lang, "help")} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <Logo size={26} className="text-accent" />
            <div>
              <div className="text-[13px] tracking-[0.3em] text-text">EYE OF GARUDA</div>
              <div className="text-[10px] tracking-[0.15em] text-muted uppercase">{terjemah(lang, tentang ? "about" : "help")}</div>
            </div>
          </div>
          <button className="tombol-ikon !h-7 !w-7 !border-0" onClick={onTutup} title={terjemah(lang, "close")} aria-label={terjemah(lang, "close")}>
            <X size={15} />
          </button>
        </div>
        <div className="gulir max-h-[70vh] flex-1 overflow-y-auto px-4 py-3 text-[12px] leading-relaxed text-muted max-sm:max-h-none">
          <p>{terjemah(lang, "about_text")}</p>
          {tip && (
            <section className="mt-3 border border-gold/25 bg-gold/5 px-3 py-2" data-testid="tip-harian" aria-live="polite">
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
            </section>
          )}
          <div className="mt-4 hidden max-sm:block pointer-coarse:block">
            <div className="label-kecil mb-1.5 text-gold">{terjemah(lang, "help_touch")}</div>
            <ul className="space-y-1.5">
              {SENTUH.map(([ikon, k]) => (
                <li key={k} className="flex items-start gap-2.5 border-b border-white/5 pb-1.5 text-text">
                  <span className="w-5 shrink-0 text-center text-accent" aria-hidden>
                    {ikon}
                  </span>
                  {terjemah(lang, k)}
                </li>
              ))}
            </ul>
          </div>
          <div className="label-kecil mb-1 mt-4 text-gold">{terjemah(lang, "help_keys_title")}</div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {PINTASAN.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 border-b border-white/5 py-1">
                <span className="text-text">{terjemah(lang, v)}</span>
                <span className="flex gap-1">
                  {k.split(" ").map((x) => (
                    <span key={x} className="kbd">
                      {x}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
          <div className="label-kecil mb-1 mt-4 text-gold">{terjemah(lang, "help_layers_title")}</div>
          <p className="mb-1.5 text-[10.5px] text-dim">{terjemah(lang, "help_layers_note")}</p>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2" data-testid="bantuan-lapisan">
            {LAPISAN.map((l) => (
              <div key={l.id} className="flex items-center justify-between gap-3 border-b border-white/5 py-1">
                <span className="flex min-w-0 items-center gap-2 text-text">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: l.warna }} />
                  <span className="truncate">{l.nama[lang]}</span>
                </span>
                <span className="kbd">{l.tombol}</span>
              </div>
            ))}
          </div>
          <div className="label-kecil mb-1 mt-4 text-gold">{terjemah(lang, "glossary_title")}</div>
          <div data-testid="glosarium">
            <input
              type="search"
              value={kueri}
              onChange={(e) => setKueri(e.target.value)}
              placeholder={terjemah(lang, "glossary_search")}
              aria-label={terjemah(lang, "glossary_search")}
              className="w-full rounded border border-white/10 bg-black/30 px-2.5 py-1.5 text-[12px] text-text outline-none placeholder:text-dim focus:border-accent/60"
            />
            <div className="mt-1 flex items-center justify-between gap-3">
              <p className="text-[10.5px] text-dim" aria-live="polite">
                {ringkasHasil(hasil.length, GLOSARIUM.length, lang)}
              </p>
              <button
                type="button"
                className="flex shrink-0 items-center gap-1 border border-white/10 px-2 py-0.5 text-[10.5px] text-muted hover:text-text"
                onClick={() => unduhTeks(glosariumMarkdown(lang), namaBerkasGlosarium(lang))}
              >
                <Download size={11} /> {terjemah(lang, "glossary_download")}
              </button>
            </div>
            <dl className="mt-1.5 space-y-1.5">
              {hasil.map((e) => (
                <div key={e.kunci} className="border-b border-white/5 pb-1.5">
                  <dt className="flex items-center justify-between gap-2 text-text">
                    <span>
                      <Sorot teks={e.istilah[lang]} q={kueri} />
                    </span>
                    <button
                      type="button"
                      className="shrink-0 text-dim hover:text-text"
                      onClick={() => salin(e)}
                      title={terjemah(lang, tersalin === e.kunci ? "glossary_copied" : "glossary_copy")}
                      aria-label={`${terjemah(lang, "glossary_copy")}: ${e.istilah[lang]}`}
                    >
                      {tersalin === e.kunci ? <Check size={12} /> : <ClipboardCopy size={12} />}
                    </button>
                  </dt>
                  <dd className="text-[11.5px]">
                    <Sorot teks={e.arti[lang]} q={kueri} />
                    {(() => {
                      const l = lapisanIstilah(e);
                      if (!l || !onLapisan) return null;
                      return (
                        <button
                          type="button"
                          className="ml-1.5 inline-flex items-center gap-1 align-middle text-[10.5px] text-dim hover:text-text"
                          onClick={() => onLapisan(l.id)}
                          title={terjemah(lang, "glossary_show_layer", { nama: l.nama[lang] })}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: l.warna }} />
                          {l.nama[lang]}
                        </button>
                      );
                    })()}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {onPanduan && (
            <button className="tombol-hud mt-4" onClick={onPanduan}>
              {terjemah(lang, "help_replay_guide")}
            </button>
          )}
          <p className="mt-4 text-[10.5px] text-dim">
            {terjemah(lang, "disclaimer")} ·{" "}
            <a className="underline hover:text-text" href="https://github.com/Avalon2222/eye-of-garuda" target="_blank" rel="noreferrer">
              github.com/Avalon2222/eye-of-garuda
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
