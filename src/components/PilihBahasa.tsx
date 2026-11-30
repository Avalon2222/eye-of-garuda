"use client";

import { Check, Languages, X } from "lucide-react";
import { terjemah, type Lang } from "@/lib/i18n";

/** Lama kartu tampil sebelum menutup sendiri (bahasa yang sedang aktif dipakai). */
const LAMA_TAMPIL_MS = 14000;

/** Nama bahasa ditulis dalam bahasanya sendiri, supaya terbaca apa pun bahasa yang sedang aktif. */
const PILIHAN: { lang: Lang; nama: string }[] = [
  { lang: "en", nama: "English" },
  { lang: "id", nama: "Bahasa Indonesia" },
];

/**
 * Kartu kecil pemilih bahasa, muncul sekali setelah layar boot pada kunjungan pertama.
 * Bukan dialog modal: peta dan tombol lain tetap bisa dipakai, dan kartu menutup sendiri saat garis
 * waktunya habis. Hitungan berhenti selama kartu disentuh kursor atau fokus keyboard.
 * `naik` menggeser kartu ke atas strip linimasa insiden di layar lebar.
 */
export default function PilihBahasa({ lang, naik = false, onPilih, onTutup }: { lang: Lang; naik?: boolean; onPilih: (lang: Lang) => void; onTutup: () => void }) {
  return (
    <div
      role="group"
      aria-label="Language / Bahasa"
      data-testid="pilih-bahasa"
      className={`pilih-bahasa glass-padat braket muncul pointer-events-auto absolute inset-x-0 bottom-[150px] z-30 mx-auto w-[min(336px,calc(100%-16px))] px-3 pb-3 pt-2 ${naik ? "sm:bottom-[156px]" : "sm:bottom-[52px]"}`}
    >
      <div className="flex items-center gap-2">
        <Languages size={13} className="shrink-0 text-gold" />
        <div className="label-kecil flex-1 text-gold">
          {terjemah(lang, "lang_pick_title")} <span className="text-dim">/ Bahasa</span>
        </div>
        <button className="tombol-ikon !h-6 !w-6 shrink-0 !border-0" onClick={onTutup} title={terjemah(lang, "close")} aria-label={terjemah(lang, "close")}>
          <X size={13} />
        </button>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        {PILIHAN.map((p) => (
          <button key={p.lang} lang={p.lang} className={`tombol-hud justify-center whitespace-nowrap !px-1.5 ${p.lang === lang ? "aktif" : ""}`} aria-pressed={p.lang === lang} onClick={() => onPilih(p.lang)}>
            {p.lang === lang && <Check size={12} className="shrink-0" />}
            {p.nama}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[10.5px] leading-snug text-dim">{terjemah(lang, "lang_pick_hint")}</p>
      <span className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-white/10" aria-hidden="true">
        <span className="pilih-bahasa-waktu block h-full bg-gold" style={{ animationDuration: `${LAMA_TAMPIL_MS}ms` }} onAnimationEnd={onTutup} />
      </span>
    </div>
  );
}
