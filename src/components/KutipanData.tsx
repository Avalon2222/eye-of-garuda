"use client";

import { useState } from "react";
import { Check, ClipboardCopy, Download } from "lucide-react";
import { unduhTeks } from "@/lib/ekspor";
import { terjemah, type Lang } from "@/lib/i18n";
import { berkasBib, GAYA_KUTIPAN, jenisSumber, kutipanProyek, kutipanSumber, NAMA_BERKAS_BIB, SUMBER, type GayaKutipan } from "@/lib/sitasi";

const LABEL_GAYA: Record<GayaKutipan, string> = { apa: "APA", bibtex: "BibTeX" };

/** Bagian "Cara mengutip" di panel data: kutipan aplikasi + semua sumber data, gaya APA atau BibTeX. */
export default function KutipanData({ lang, diakses }: { lang: Lang; diakses?: number }) {
  const [gaya, setGaya] = useState<GayaKutipan>("apa");
  const [waktu] = useState(() => diakses ?? Date.now());
  const [disalin, setDisalin] = useState<string | null>(null);
  const salin = async (kunci: string, teks: string) => {
    try {
      await navigator.clipboard.writeText(teks);
      setDisalin(kunci);
      setTimeout(() => setDisalin(null), 1600);
    } catch {
      setDisalin(null);
    }
  };
  const proyek = kutipanProyek(gaya, lang, waktu);
  const sumber = kutipanSumber(gaya, lang, waktu);
  return (
    <section data-testid="cara-mengutip">
      <div className="mb-1 mt-4 flex items-center justify-between gap-2">
        <div className="label-kecil">{terjemah(lang, "cite_title")}</div>
        <div role="group" aria-label={terjemah(lang, "cite_style")} className="flex gap-1">
          {GAYA_KUTIPAN.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={gaya === g}
              onClick={() => setGaya(g)}
              className={`border px-1.5 py-0.5 text-[10px] ${gaya === g ? "border-accent/60 text-text" : "border-white/10 text-muted hover:text-text"}`}
            >
              {LABEL_GAYA[g]}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-2 text-[10px] text-muted">{terjemah(lang, "cite_note")}</p>
      <div className="mb-1 flex items-center justify-between text-[10px] text-dim">
        <span>{terjemah(lang, "cite_this_app")}</span>
        <button type="button" className="flex items-center gap-1 text-muted hover:text-text" onClick={() => salin("proyek", proyek)}>
          {disalin === "proyek" ? <Check size={12} /> : <ClipboardCopy size={12} />} {terjemah(lang, disalin === "proyek" ? "data_share_copied" : "data_share_copy")}
        </button>
      </div>
      <pre className="mb-2 whitespace-pre-wrap break-words border border-white/10 bg-black/30 p-2 text-[10.5px] text-text">{proyek}</pre>
      <div className="mb-1 flex items-center justify-between text-[10px] text-dim">
        <span>{terjemah(lang, "cite_sources", { n: SUMBER.length })}</span>
        <button type="button" className="flex items-center gap-1 text-muted hover:text-text" onClick={() => salin("sumber", sumber)}>
          {disalin === "sumber" ? <Check size={12} /> : <ClipboardCopy size={12} />} {terjemah(lang, disalin === "sumber" ? "data_share_copied" : "data_share_copy")}
        </button>
      </div>
      <ul className="text-[10.5px]">
        {SUMBER.map((s) => (
          <li key={s.kunci} className="flex flex-wrap justify-between gap-x-3 border-t border-white/5 py-0.5 text-muted">
            <span>
              <a href={s.url} target="_blank" rel="noreferrer" className="text-text underline decoration-white/20 hover:decoration-white/60">
                {s.judul}
              </a>{" "}
              · {s.penerbit}
            </span>
            <span>
              {s.dipakai[lang]} · {jenisSumber(s, lang)}
              {s.lisensi ? ` · ${s.lisensi}` : ""}
            </span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-2 flex items-center gap-1 border border-white/10 px-2 py-1 text-[10px] text-muted hover:text-text"
        onClick={() => unduhTeks(berkasBib(waktu), NAMA_BERKAS_BIB, "application/x-bibtex")}
      >
        <Download size={12} /> {terjemah(lang, "cite_bib")}
      </button>
    </section>
  );
}
