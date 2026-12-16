"use client";

import { useEffect, useState } from "react";
import { Check, ClipboardCopy, Download, X } from "lucide-react";
import { barisTabelAnggaran, deskripsiAnggaran, deskripsiKawasan, keteranganAlutsista, labelBatangAnggaran, persenBertanda } from "@/lib/aksesGrafik";
import { unduhTeks } from "@/lib/ekspor";
import { formatAngka, terjemah, type Lang } from "@/lib/i18n";
import { ambilSumberKesegaran, hitungKesegaran, kesegaranCsv, ringkasKesegaran, teksKesegaran, teksWaktu, type BarisKesegaran, type StatusKesegaran } from "@/lib/kesegaran";
import { cekKualitasSemua, laporanMarkdown, namaBerkasLaporan, ringkasKualitas, teksBagikan } from "@/lib/laporanData";
import { belanjaPerPersonel, cagrAnggaran, csvKawasan, keCsv, namaBerkasAlutsista, lonjakanTerbesar, nilaiKawasan, perubahanTahunan, peringkatKawasan, ringkasMatra, saringAlutsista, urutKawasan, type KunciKawasan } from "@/lib/tabelData";
import { useFokusPanel } from "@/lib/useFokusPanel";
import BandingNegara from "./BandingNegara";
import BandingPeriode from "./BandingPeriode";
import KamusData from "./KamusData";
import KlasemenLapisan from "./KlasemenLapisan";
import KutipanData from "./KutipanData";
import PerubahanData from "./PerubahanData";
import SaringLapisan from "./SaringLapisan";

interface Tabel {
  anggaran_indonesia: { tahun: number; rp_triliun: number; persen_pdb: number; keyakinan: string; catatan: string; sumber: string }[];
  anggaran_kawasan: { negara: string; usd_miliar: number; persen_pdb: number; personel_ribu: number; keyakinan: string; sumber: string }[];
  alutsista: { matra: string; nama: string; jumlah: number; status: string; sumber: string }[];
}

function BarVertikal({ data, lang }: { data: Tabel["anggaran_indonesia"]; lang: Lang }) {
  const maks = Math.max(...data.map((d) => d.rp_triliun));
  const yoy = new Map(perubahanTahunan(data).map((p) => [p.tahun, p.persen]));
  const W = 560, H = 170, pad = 28;
  const lebar = (W - pad * 2) / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="group" aria-label={deskripsiAnggaran(data, lang)}>
      {data.map((d, i) => {
        const h = ((H - 40) * d.rp_triliun) / maks;
        const x = pad + i * lebar + 4;
        const label = labelBatangAnggaran(d, yoy.get(d.tahun), lang);
        return (
          // Setiap batang bisa difokus dengan Tab, jadi pengguna keyboard bisa membaca nilainya satu per satu.
          <g key={d.tahun} tabIndex={0} role="img" aria-label={label} className="outline-none [&:focus-visible>rect]:stroke-white">
            <title>{label}</title>
            <rect x={x} y={H - 24 - h} width={lebar - 8} height={h} fill={d.keyakinan === "rendah" ? "rgba(251,191,36,0.55)" : "rgba(255,90,60,0.75)"} />
            <text x={x + (lebar - 8) / 2} y={H - 28 - h} textAnchor="middle" fontSize="9" fill="#e5e7eb">
              {d.rp_triliun.toFixed(0)}
            </text>
            <text x={x + (lebar - 8) / 2} y={H - 10} textAnchor="middle" fontSize="9" fill="#8b95a7">
              {d.tahun}
            </text>
          </g>
        );
      })}
      <text x={pad} y={12} fontSize="9" fill="#8b95a7">
        {terjemah(lang, "data_budget_axis")}
      </text>
    </svg>
  );
}

function TabelAnggaran({ data, lang }: { data: Tabel["anggaran_indonesia"]; lang: Lang }) {
  return (
    <table className="w-full text-[11px]">
      <thead className="text-dim">
        <tr>
          <th scope="col" className="py-1 pr-3 text-left font-normal">{terjemah(lang, "report_col_year")}</th>
          <th scope="col" className="py-1 pr-3 text-right font-normal">{terjemah(lang, "report_col_budget")}</th>
          <th scope="col" className="py-1 pr-3 text-right font-normal">{terjemah(lang, "report_col_gdp")}</th>
          <th scope="col" className="py-1 text-right font-normal">{terjemah(lang, "alt_col_change")}</th>
        </tr>
      </thead>
      <tbody>
        {barisTabelAnggaran(data, lang).map((b) => (
          <tr key={b.tahun} className={`border-t border-white/5 ${b.perkiraan ? "text-amber-300" : "text-text"}`}>
            <th scope="row" className="py-1 pr-3 text-left font-normal">{b.tahun}</th>
            <td className="py-1 pr-3 text-right tabular-nums">{b.pagu}</td>
            <td className="py-1 pr-3 text-right tabular-nums">{b.pdb}</td>
            <td className="py-1 text-right tabular-nums">{b.perubahan}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RingkasLonjakan({ data, lang }: { data: Tabel["anggaran_indonesia"]; lang: Lang }) {
  const { naik, turun } = lonjakanTerbesar(data);
  const bagian = [
    naik && naik.persen != null ? terjemah(lang, "data_budget_jump", { tahun: naik.tahun, pct: persenBertanda(naik.persen, lang) }) : "",
    turun && turun.persen != null ? terjemah(lang, "data_budget_drop", { tahun: turun.tahun, pct: persenBertanda(turun.persen, lang) }) : "",
  ].filter(Boolean);
  const cagr = cagrAnggaran(data);
  return (
    <div className="space-y-0.5 text-[10px] text-muted">
      {bagian.length > 0 && <div>{bagian.join(" · ")}</div>}
      {cagr && <div>{terjemah(lang, "data_budget_cagr", { pct: `${formatAngka(cagr.persen, lang, 1)}%`, dari: cagr.dari, sampai: cagr.sampai })}</div>}
    </div>
  );
}

function BarHorizontal({ data, lang }: { data: Tabel["anggaran_kawasan"]; lang: Lang }) {
  const [kunci, setKunci] = useState<KunciKawasan>("usd");
  const urut = urutKawasan(data, kunci);
  const maks = (urut.length > 0 ? nilaiKawasan(urut[0], kunci) : 0) || 1;
  const peringkat = peringkatKawasan(data, "Indonesia");
  return (
    <div className="space-y-1">
      <div className="mb-1 flex items-center gap-1 text-[10px] text-dim" role="group" aria-label={terjemah(lang, "data_sort_by")}>
        <span className="mr-1">{terjemah(lang, "data_sort_by")}</span>
        {(["usd", "pdb", "personel"] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kunci === k}
            onClick={() => setKunci(k)}
            className={`border px-1.5 py-0.5 ${kunci === k ? "border-accent/60 text-text" : "border-white/10 text-muted hover:text-text"}`}
          >
            {terjemah(lang, k === "usd" ? "data_sort_usd" : k === "pdb" ? "data_sort_gdp" : "data_sort_personnel")}
          </button>
        ))}
      </div>
      {urut.map((d) => (
        <div key={d.negara} className="grid grid-cols-[76px_1fr_auto] items-center gap-2 text-[11px] sm:grid-cols-[92px_1fr_auto]">
          <span className={d.negara === "Indonesia" ? "text-accent" : "text-muted"}>{d.negara}</span>
          <div className="h-3 bg-white/5">
            <div className="h-full" style={{ width: `${(nilaiKawasan(d, kunci) / maks) * 100}%`, background: d.negara === "Indonesia" ? "#ff5a3c" : "#3b82f6", opacity: d.keyakinan === "rendah" ? 0.5 : 0.85 }} />
          </div>
          {kunci === "personel" ? (
            <span className="whitespace-nowrap text-right tabular-nums text-text">
              {(() => {
                const v = belanjaPerPersonel(d);
                return v == null ? "–" : terjemah(lang, "data_per_personnel", { n: formatAngka(v, lang) });
              })()}
            </span>
          ) : (
            <span className="whitespace-nowrap text-right tabular-nums text-text">
              ${d.usd_miliar}
              <span className="text-dim">B</span> <span className="inline-block w-[34px] text-dim">{d.persen_pdb}%</span>
            </span>
          )}
        </div>
      ))}
      {/* Urutan baru ikut dibacakan pembaca layar saat tombol urutkan ditekan. */}
      <p className="sr-only" aria-live="polite">
        {deskripsiKawasan(data, kunci, lang)}
      </p>
      {peringkat && <div className="pt-1 text-[10px] text-muted">{terjemah(lang, "data_region_rank", peringkat)}</div>}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="text-[9.5px] text-dim">{terjemah(lang, "data_region_note")}</div>
        <button
          type="button"
          className="flex items-center gap-1 border border-white/10 px-2 py-0.5 text-[10px] text-muted hover:text-text"
          onClick={() => {
            const { nama, isi } = csvKawasan(data, kunci);
            unduhTeks(isi, nama, "text/csv");
          }}
        >
          <Download size={12} /> {terjemah(lang, "data_download_csv")}
        </button>
      </div>
    </div>
  );
}

const WARNA_KESEGARAN: Record<StatusKesegaran, string> = {
  segar: "text-emerald-300",
  agak_lama: "text-amber-300",
  lama: "text-red-400",
  statis: "text-dim",
  kosong: "text-dim",
};

/** Umur tiap sumber data (snapshot kapal, katalog satelit, SIPRI, lapisan statis) dibanding jadwalnya. */
function KesegaranData({ lang }: { lang: Lang }) {
  const [baris, setBaris] = useState<BarisKesegaran[] | null>(null);
  useEffect(() => {
    let aktif = true;
    ambilSumberKesegaran().then((s) => {
      if (aktif) setBaris(hitungKesegaran(s));
    });
    return () => {
      aktif = false;
    };
  }, []);
  if (!baris) return null;
  const { total, perhatian } = ringkasKesegaran(baris);
  return (
    <>
      <div className="label-kecil mb-1 mt-4">{terjemah(lang, "fresh_title")}</div>
      <p className="mb-2 text-[10px] text-muted">{terjemah(lang, "fresh_note")}</p>
      <p className={`mb-2 text-[11px] ${perhatian ? "text-amber-300" : "text-emerald-300"}`}>
        {perhatian ? terjemah(lang, "fresh_attention", { n: perhatian, total }) : terjemah(lang, "fresh_ok", { total })}
      </p>
      <ul className="text-[10.5px]">
        {baris.map((b) => (
          <li key={b.kunci} className="flex flex-wrap justify-between gap-x-3 border-t border-white/5 py-0.5 text-muted" aria-label={teksKesegaran(b, lang)}>
            <span>
              <span aria-hidden="true" className={WARNA_KESEGARAN[b.status]}>●</span> <span className="text-text">{terjemah(lang, b.kunci)}</span> · {terjemah(lang, `fresh_sched_${b.irama}`)}
            </span>
            <span className="tabular-nums">
              {teksWaktu(b, lang)} · <span className={WARNA_KESEGARAN[b.status]}>{terjemah(lang, `fresh_${b.status}`)}</span>
            </span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-2 flex items-center gap-1 border border-white/10 px-2 py-1 text-[10px] text-muted hover:text-text"
        onClick={() => unduhTeks(kesegaranCsv(baris, lang), "kesegaran_data.csv", "text/csv")}
      >
        <Download size={12} /> {terjemah(lang, "data_download_csv")}: {terjemah(lang, "fresh_download")}
      </button>
    </>
  );
}

export default function DataPanel({ lang, onTutup }: { lang: Lang; onTutup: () => void }) {
  const [t, setT] = useState<Tabel | null>(null);
  const [matra, setMatra] = useState<string | null>(null);
  const [anggaranTabel, setAnggaranTabel] = useState(false);
  const [disalin, setDisalin] = useState(false);
  const salinTeks = async (teks: string) => {
    try {
      await navigator.clipboard.writeText(teks);
      setDisalin(true);
      setTimeout(() => setDisalin(false), 1600);
    } catch {
      setDisalin(false);
    }
  };
  const panel = useFokusPanel<HTMLDivElement>({ jebak: true });
  useEffect(() => {
    fetch("/data/tabel.json")
      .then((r) => r.json())
      .then(setT)
      .catch(() => setT(null));
  }, []);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 sm:p-3 sm:backdrop-blur-[2px]" onClick={onTutup}>
      <div ref={panel} tabIndex={-1} className="glass braket muncul lembar-hp flex max-h-[88vh] w-[720px] max-w-full flex-col outline-none" role="dialog" aria-modal="true" aria-label={terjemah(lang, "data_panel")} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="text-[12px] tracking-[0.25em] text-text uppercase">{terjemah(lang, "data_panel")}</div>
          <button className="tombol-ikon !h-7 !w-7 !border-0" onClick={onTutup} title={terjemah(lang, "close")} aria-label={terjemah(lang, "close")}>
            <X size={15} />
          </button>
        </div>
        <div className="gulir flex-1 overflow-y-auto px-4 py-3">
          {!t && <div className="text-dim">{terjemah(lang, "loading")}…</div>}
          {t && (
            <>
              <div className="mb-1 flex items-center justify-between gap-2">
                <div className="label-kecil">{terjemah(lang, "data_budget_title")}</div>
                <button
                  type="button"
                  aria-pressed={anggaranTabel}
                  className="border border-white/10 px-1.5 py-0.5 text-[10px] text-muted hover:text-text"
                  onClick={() => setAnggaranTabel((v) => !v)}
                >
                  {terjemah(lang, anggaranTabel ? "alt_show_chart" : "alt_show_table")}
                </button>
              </div>
              {anggaranTabel ? <TabelAnggaran data={t.anggaran_indonesia} lang={lang} /> : <BarVertikal data={t.anggaran_indonesia} lang={lang} />}
              <RingkasLonjakan data={t.anggaran_indonesia} lang={lang} />
              <div className="label-kecil mb-2 mt-4">{terjemah(lang, "data_region_title")}</div>
              <BarHorizontal data={t.anggaran_kawasan} lang={lang} />
              <BandingNegara data={t.anggaran_kawasan} lang={lang} />
              <BandingPeriode lang={lang} />
              <div className="label-kecil mb-2 mt-4">{terjemah(lang, "data_equipment_title")}</div>
              <div className="mb-2 grid gap-1 sm:grid-cols-3">
                {ringkasMatra(t.alutsista).map((r) => (
                  <button
                    key={r.matra}
                    type="button"
                    aria-pressed={matra === r.matra}
                    title={terjemah(lang, "data_branch_filter")}
                    onClick={() => setMatra((m) => (m === r.matra ? null : r.matra))}
                    className={`border px-2 py-1 text-left text-[10px] text-muted ${matra === r.matra ? "border-accent/60" : "border-white/10 hover:border-white/25"}`}
                  >
                    <span className="mr-1 text-text">{r.matra}</span>
                    {terjemah(lang, "data_branch_summary", { jenis: r.jenis, aktif: formatAngka(r.aktif, lang), pengadaan: formatAngka(r.pengadaan, lang) })}
                  </button>
                ))}
              </div>
              <table className="w-full text-[11px]">
                <caption className="sr-only" aria-live="polite">
                  {keteranganAlutsista(saringAlutsista(t.alutsista, matra).length, matra, lang)}
                </caption>
                <thead className="text-dim">
                  <tr>
                    <th scope="col" className="hidden py-1 pr-3 text-left font-normal sm:table-cell">{terjemah(lang, "data_col_branch")}</th>
                    <th scope="col" className="py-1 pr-3 text-left font-normal">{terjemah(lang, "data_col_equipment")}</th>
                    <th scope="col" className="py-1 pr-3 text-right font-normal">{terjemah(lang, "data_col_qty")}</th>
                    <th scope="col" className="hidden py-1 text-left font-normal sm:table-cell">{terjemah(lang, "data_col_status")}</th>
                  </tr>
                </thead>
                <tbody>
                  {saringAlutsista(t.alutsista, matra).map((a) => (
                    <tr key={a.nama} className="border-t border-white/5">
                      <td className="hidden py-1 pr-3 align-top text-muted sm:table-cell">{a.matra}</td>
                      <td className="py-1 pr-3 align-top text-text">
                        {a.nama}
                        <span className="block text-[10px] text-muted sm:hidden">
                          {a.matra} · {a.status}
                        </span>
                      </td>
                      <td className="py-1 pr-3 text-right align-top tabular-nums text-text">{a.jumlah ?? "–"}</td>
                      <td className="hidden py-1 align-top text-muted sm:table-cell">{a.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-3 flex flex-wrap gap-2 text-[10px]">
                <button
                  type="button"
                  className="flex items-center gap-1 border border-white/10 px-2 py-1 text-muted hover:text-text"
                  onClick={() => unduhTeks(keCsv(t.anggaran_indonesia, ["tahun", "rp_triliun", "persen_pdb", "keyakinan", "catatan", "sumber"]), "anggaran_pertahanan_indonesia.csv", "text/csv")}
                >
                  <Download size={12} /> {terjemah(lang, "data_download_csv")}: {terjemah(lang, "data_budget_title")}
                </button>
                <button
                  type="button"
                  className="flex items-center gap-1 border border-white/10 px-2 py-1 text-muted hover:text-text"
                  onClick={() => unduhTeks(keCsv(saringAlutsista(t.alutsista, matra), ["matra", "nama", "jumlah", "status", "sumber"]), namaBerkasAlutsista(matra), "text/csv")}
                >
                  <Download size={12} /> {terjemah(lang, "data_download_csv")}: {terjemah(lang, "data_equipment_title")}
                </button>
                <button
                  type="button"
                  className="flex items-center gap-1 border border-white/10 px-2 py-1 text-muted hover:text-text"
                  onClick={() => unduhTeks(laporanMarkdown(t, lang), namaBerkasLaporan(lang))}
                >
                  <Download size={12} /> {terjemah(lang, "data_download_md")}
                </button>
              </div>
              <div className="label-kecil mb-1 mt-4">{terjemah(lang, "data_q_title")}</div>
              {(() => {
                const semua = cekKualitasSemua(t);
                const { total, perhatian } = ringkasKualitas(semua);
                return (
                  <>
                    <p className="mb-2 text-[10px] text-muted">{terjemah(lang, "data_q_note")}</p>
                    <p className={`mb-2 text-[11px] ${perhatian ? "text-amber-300" : "text-emerald-300"}`}>
                      {perhatian ? terjemah(lang, "data_q_attention", { n: perhatian, total }) : terjemah(lang, "data_q_ok", { total })}
                    </p>
                    <ul className="grid gap-x-4 text-[10.5px] sm:grid-cols-2">
                      {semua.map((p) => (
                        <li key={p.kunci} className={`flex justify-between border-t border-white/5 py-0.5 ${p.perhatian ? "text-amber-300" : "text-muted"}`}>
                          <span>{terjemah(lang, p.kunci)}</span>
                          <span className="tabular-nums">{p.nilai}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                );
              })()}
              <KesegaranData lang={lang} />
              <PerubahanData lang={lang} />
              <KamusData data={t} lang={lang} />
              <KlasemenLapisan lang={lang} />
              <SaringLapisan lang={lang} />
              <div className="label-kecil mb-1 mt-4">{terjemah(lang, "data_share_title")}</div>
              <p className="mb-2 text-[10px] text-muted">{terjemah(lang, "data_share_note")}</p>
              <div className="flex items-start gap-2">
                <p className="flex-1 border border-white/10 bg-black/30 p-2 text-[11px] text-text">{teksBagikan(t, lang)}</p>
                <button
                  type="button"
                  className="flex items-center gap-1 border border-white/10 px-2 py-1 text-[10px] text-muted hover:text-text"
                  onClick={() => salinTeks(teksBagikan(t, lang))}
                >
                  {disalin ? <Check size={12} /> : <ClipboardCopy size={12} />} {terjemah(lang, disalin ? "data_share_copied" : "data_share_copy")}
                </button>
              </div>
              <KutipanData lang={lang} />
              <p className="mt-3 text-[9.5px] text-dim">{terjemah(lang, "data_sources")}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
