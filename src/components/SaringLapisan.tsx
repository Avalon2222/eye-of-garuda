"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Download, X } from "lucide-react";
import { unduhTeks } from "@/lib/ekspor";
import { terjemah, type Lang } from "@/lib/i18n";
import {
  MAKS_TAMPIL,
  SUMBER_BAWAAN,
  SUMBER_SARING,
  csvSaring,
  jenisProperti,
  keterangan,
  pilihan,
  rentang,
  syaratAktif,
  teksNilai,
  teksRingkasan,
  terapkan,
  type KoleksiSaring,
  type Syarat,
} from "@/lib/saring";

const KOTAK = "border border-white/10 bg-transparent px-1.5 py-0.5 text-[11px] text-text outline-none focus:border-accent/60";

/** Syarat awal untuk satu properti: rentang penuh untuk angka, daftar kosong untuk kategori, potongan kosong untuk teks. */
export function syaratAwal(k: KoleksiSaring, properti: string): Syarat | null {
  const jenis = jenisProperti(k)[properti];
  if (!jenis) return null;
  if (jenis === "angka") {
    const r = rentang(k, properti);
    return r ? { properti, jenis, bawah: r[0], atas: r[1] } : null;
  }
  return jenis === "kategori" ? { properti, jenis, nilai: [] } : { properti, jenis, potongan: "" };
}

/** Ganti satu syarat di daftar (menurut propertinya) tanpa mengubah urutan. */
export function gantiSyarat(daftar: Syarat[], baru: Syarat): Syarat[] {
  return daftar.map((s) => (s.properti === baru.properti ? baru : s));
}

/**
 * Bagian "Penyaring lapisan" di panel data: titik satu lapisan disaring menurut syarat per properti; setiap properti
 * yang dipilih mendapat widget sesuai jenisnya (dua kotak angka, tombol pilihan, atau kotak teks). `awal` mengisi data
 * per berkas tanpa mengambil dari jaringan dan `syaratAwal` mengisi daftar syarat (dipakai tes).
 */
export default function SaringLapisan({ lang, awal, sumberAwal, syaratAwal: daftarAwal }: { lang: Lang; awal?: Record<string, KoleksiSaring> | null; sumberAwal?: string; syaratAwal?: Syarat[] }) {
  const [kunci, setKunci] = useState(sumberAwal ?? SUMBER_BAWAAN.kunci);
  const [data, setData] = useState<Record<string, KoleksiSaring>>(awal ?? {});
  const [daftar, setDaftar] = useState<Syarat[]>(daftarAwal ?? []);
  const sumber = SUMBER_SARING.find((s) => s.kunci === kunci) ?? SUMBER_BAWAAN;
  const berkas = sumber.berkas;
  const sudahAda = Boolean(data[berkas]);
  useEffect(() => {
    if (awal !== undefined || sudahAda) return;
    let aktif = true;
    fetch(`/data/${berkas}`)
      .then((r) => (r.ok ? (r.json() as Promise<KoleksiSaring>) : null))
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
  const jenis = jenisProperti(koleksi);
  const total = koleksi.features?.length ?? 0;
  const hasil = terapkan(koleksi, daftar);
  const aktif = syaratAktif(daftar);
  const sisaProperti = Object.keys(jenis).filter((p) => !daftar.some((s) => s.properti === p));
  const gantiSumber = (e: ChangeEvent<HTMLSelectElement>) => {
    setKunci(e.target.value);
    setDaftar([]);
  };
  const tambah = (e: ChangeEvent<HTMLSelectElement>) => {
    const s = syaratAwal(koleksi, e.target.value);
    if (s) setDaftar((lama) => [...lama, s]);
  };
  const hapus = (properti: string) => setDaftar((lama) => lama.filter((s) => s.properti !== properti));
  const angka = (teks: string, cadangan: number) => {
    const v = Number(teks);
    return teks.trim() === "" || !Number.isFinite(v) ? cadangan : v;
  };
  return (
    <section data-testid="saring-lapisan">
      <div className="label-kecil mb-1 mt-4">{terjemah(lang, "filter_title")}</div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <label htmlFor="saring-sumber">{terjemah(lang, "filter_source")}</label>
        <select id="saring-sumber" value={sumber.kunci} onChange={gantiSumber} className={KOTAK}>
          {SUMBER_SARING.map((s) => (
            <option key={s.kunci} value={s.kunci}>
              {terjemah(lang, s.label)}
            </option>
          ))}
        </select>
        <label htmlFor="saring-properti">{terjemah(lang, "filter_property")}</label>
        <select id="saring-properti" value="" onChange={tambah} className={KOTAK} disabled={!sisaProperti.length}>
          <option value="">{terjemah(lang, "filter_pick")}</option>
          {sisaProperti.map((p) => (
            <option key={p} value={p}>
              {p} ({terjemah(lang, `filter_type_${jenis[p]}` as "filter_type_angka")})
            </option>
          ))}
        </select>
      </div>
      {daftar.map((s) => (
        <div key={s.properti} className="mb-1.5 flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-1.5 text-[11px]" data-testid={`saring-syarat-${s.properti}`}>
          <span className="mr-1 text-text">{s.properti}</span>
          {s.jenis === "angka" && (
            <>
              <label className="text-dim" htmlFor={`saring-bawah-${s.properti}`}>{terjemah(lang, "filter_from")}</label>
              <input id={`saring-bawah-${s.properti}`} type="number" step="any" value={s.bawah} className={`${KOTAK} w-24`}
                onChange={(e) => setDaftar((lama) => gantiSyarat(lama, { ...s, bawah: angka(e.target.value, s.bawah) }))} />
              <label className="text-dim" htmlFor={`saring-atas-${s.properti}`}>{terjemah(lang, "filter_to")}</label>
              <input id={`saring-atas-${s.properti}`} type="number" step="any" value={s.atas} className={`${KOTAK} w-24`}
                onChange={(e) => setDaftar((lama) => gantiSyarat(lama, { ...s, atas: angka(e.target.value, s.atas) }))} />
            </>
          )}
          {s.jenis === "kategori" &&
            pilihan(koleksi, s.properti).map((v) => {
              const dipilih = s.nilai.includes(v);
              return (
                <button key={v} type="button" aria-pressed={dipilih}
                  className={`border px-1.5 py-0.5 text-[10px] ${dipilih ? "border-accent/70 text-text" : "border-white/10 text-muted hover:text-text"}`}
                  onClick={() => setDaftar((lama) => gantiSyarat(lama, { ...s, nilai: dipilih ? s.nilai.filter((x) => x !== v) : [...s.nilai, v] }))}>
                  {v}
                </button>
              );
            })}
          {s.jenis === "teks" && (
            <input type="text" value={s.potongan} placeholder={terjemah(lang, "filter_text_placeholder")} aria-label={s.properti} className={`${KOTAK} w-40`}
              onChange={(e) => setDaftar((lama) => gantiSyarat(lama, { ...s, potongan: e.target.value }))} />
          )}
          <button type="button" className="ml-auto text-dim hover:text-text" aria-label={terjemah(lang, "filter_remove", { p: s.properti })} onClick={() => hapus(s.properti)}>
            <X size={12} />
          </button>
        </div>
      ))}
      {/* Ringkasan ikut dibacakan pembaca layar saat syarat berubah. */}
      <p className="mb-1 text-[11px] text-muted" aria-live="polite">
        {teksRingkasan(total, hasil.length, daftar, lang)}
      </p>
      {hasil.length > 0 && (
        <table className="w-full text-[11px]">
          <thead className="text-dim">
            <tr>
              {sumber.tampil.map((p) => (
                <th key={p} scope="col" className="py-1 pr-3 text-left font-normal">{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hasil.slice(0, MAKS_TAMPIL).map((f, i) => (
              <tr key={teksNilai(f.properties?.id) || i} className="border-t border-white/5 text-text">
                {sumber.tampil.map((p) => (
                  <td key={p} className="py-1 pr-3">{teksNilai(f.properties?.[p])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="text-[9.5px] text-dim">
          {terjemah(lang, "filter_note")}
          {hasil.length > MAKS_TAMPIL && ` ${terjemah(lang, "filter_more", { n: MAKS_TAMPIL })}`}
        </div>
        <button
          type="button"
          className="flex items-center gap-1 border border-white/10 px-2 py-0.5 text-[10px] text-muted hover:text-text"
          onClick={() => {
            const { nama, isi } = csvSaring(hasil, sumber, aktif);
            unduhTeks(isi, nama, "text/csv");
          }}
        >
          <Download size={12} /> {terjemah(lang, "filter_csv")}
        </button>
      </div>
    </section>
  );
}
