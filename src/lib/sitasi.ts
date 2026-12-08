/**
 * Cara mengutip Eye of Garuda dan sumber datanya (dua bahasa).
 *
 * Metadata proyek dan semua sumber data disimpan di satu tempat, lalu fungsi murni di bawah mengubahnya
 * menjadi kutipan gaya APA, entri BibTeX, berkas .bib, dan isi CITATION.cff. Siapa pun yang memakai
 * peta atau angkanya bisa menyebut sumber aslinya dengan benar, dan GitHub otomatis menampilkan tombol
 * "Cite this repository" dari CITATION.cff.
 */

import type { Lang } from "./i18n";

export type GayaKutipan = "apa" | "bibtex";
export const GAYA_KUTIPAN: GayaKutipan[] = ["apa", "bibtex"];

export type JenisSumber = "api" | "dataset" | "peta" | "ensiklopedia";

const JENIS: Record<JenisSumber, { id: string; en: string }> = {
  api: { id: "API data", en: "Data API" },
  dataset: { id: "Dataset", en: "Dataset" },
  peta: { id: "Data spasial", en: "Spatial data" },
  ensiklopedia: { id: "Basis pengetahuan", en: "Knowledge base" },
};

export interface Proyek {
  judul: string;
  ringkasan: string;
  penulis: string;
  tahun: number;
  rilis: string;
  repo: string;
  aplikasi: string;
  lisensi: string;
  kataKunci: string[];
}

export interface SumberData {
  /** kunci BibTeX: huruf kecil/angka tanpa spasi, unik */
  kunci: string;
  judul: string;
  penerbit: string;
  url: string;
  tahun?: number;
  lisensi?: string;
  jenis: JenisSumber;
  /** lapisan atau bagian aplikasi yang memakai sumber ini */
  dipakai: { id: string; en: string };
}

export const PROYEK: Proyek = {
  judul: "Eye of Garuda",
  ringkasan:
    "Defense console on a 3D globe for the Indonesian archipelago: TNI bases, foreign bases, live military aircraft, " +
    "satellites and ships, undersea cables, SIPRI arms imports and War Room scenarios, built from public data.",
  penulis: "Avalon2222",
  tahun: 2026,
  rilis: "2026-11-05",
  repo: "https://github.com/Avalon2222/eye-of-garuda",
  aplikasi: "https://eye-of-garuda.vercel.app",
  lisensi: "MIT",
  kataKunci: ["defense", "geospatial", "indonesia", "maplibre", "nextjs", "open-data", "osint", "satellite-tracking"],
};

export const SUMBER: SumberData[] = [
  {
    kunci: "adsblol",
    judul: "adsb.lol API v2 (military aircraft)",
    penerbit: "adsb.lol",
    url: "https://api.adsb.lol/docs",
    lisensi: "ODbL",
    jenis: "api",
    dipakai: { id: "Pesawat militer live", en: "Live military aircraft" },
  },
  {
    kunci: "airplaneslive",
    judul: "airplanes.live REST API",
    penerbit: "airplanes.live",
    url: "https://airplanes.live/api-guide/",
    jenis: "api",
    dipakai: { id: "Cadangan pesawat militer", en: "Military aircraft fallback" },
  },
  {
    kunci: "aisstream",
    judul: "aisstream.io WebSocket API",
    penerbit: "aisstream.io",
    url: "https://aisstream.io/documentation",
    jenis: "api",
    dipakai: { id: "Kapal (AIS)", en: "Ships (AIS)" },
  },
  {
    kunci: "celestrak",
    judul: "CelesTrak GP element sets",
    penerbit: "CelesTrak",
    url: "https://celestrak.org/NORAD/elements/",
    lisensi: "Bebas dengan atribusi CelesTrak",
    jenis: "dataset",
    dipakai: { id: "Satelit dan jadwal lintasan", en: "Satellites and pass schedule" },
  },
  {
    kunci: "gcat",
    judul: "General Catalog of Artificial Space Objects (GCAT)",
    penerbit: "Jonathan C. McDowell",
    url: "https://planet4589.org/space/gcat/",
    lisensi: "CC BY 4.0",
    jenis: "dataset",
    dipakai: { id: "Negara dan misi satelit", en: "Satellite owners and missions" },
  },
  {
    kunci: "sipriarms",
    judul: "SIPRI Arms Transfers Database",
    penerbit: "Stockholm International Peace Research Institute",
    url: "https://www.sipri.org/databases/armstransfers",
    jenis: "dataset",
    dipakai: { id: "Impor senjata 2000–2025", en: "Arms imports 2000–2025" },
  },
  {
    kunci: "siprimilex2025",
    judul: "SIPRI Military Expenditure Database",
    penerbit: "Stockholm International Peace Research Institute",
    url: "https://www.sipri.org/databases/milex",
    tahun: 2025,
    jenis: "dataset",
    dipakai: { id: "Belanja militer kawasan", en: "Regional military spending" },
  },
  {
    kunci: "marineregions",
    judul: "Maritime Boundaries Geodatabase, version 12",
    penerbit: "Flanders Marine Institute",
    url: "https://www.marineregions.org/",
    tahun: 2023,
    lisensi: "CC BY 4.0",
    jenis: "peta",
    dipakai: { id: "ZEE Indonesia", en: "Indonesian EEZ" },
  },
  {
    kunci: "telegeography",
    judul: "Submarine Cable Map",
    penerbit: "TeleGeography",
    url: "https://www.submarinecablemap.com/",
    lisensi: "CC BY-NC-SA 3.0",
    jenis: "peta",
    dipakai: { id: "Kabel bawah laut", en: "Undersea cables" },
  },
  {
    kunci: "opensanctions",
    judul: "OpenSanctions Default dataset",
    penerbit: "OpenSanctions",
    url: "https://www.opensanctions.org/datasets/default/",
    lisensi: "CC BY-NC 4.0",
    jenis: "dataset",
    dipakai: { id: "Kapal tersanksi", en: "Sanctioned vessels" },
  },
  {
    kunci: "ourairports",
    judul: "OurAirports open data",
    penerbit: "OurAirports",
    url: "https://ourairports.com/data/",
    lisensi: "Domain publik",
    jenis: "dataset",
    dipakai: { id: "Bandara kawasan", en: "Regional airports" },
  },
  {
    kunci: "wikidata",
    judul: "Wikidata",
    penerbit: "Wikimedia Foundation",
    url: "https://www.wikidata.org/",
    lisensi: "CC0",
    jenis: "ensiklopedia",
    dipakai: { id: "Pelabuhan dan instalasi militer asing", en: "Ports and foreign military sites" },
  },
  {
    kunci: "openstreetmap",
    judul: "OpenStreetMap",
    penerbit: "OpenStreetMap contributors",
    url: "https://www.openstreetmap.org/copyright",
    lisensi: "ODbL",
    jenis: "peta",
    dipakai: { id: "Koordinat markas dan satuan TNI", en: "TNI base and unit coordinates" },
  },
  {
    kunci: "wikipedia",
    judul: "Wikipedia",
    penerbit: "Wikimedia Foundation",
    url: "https://www.wikipedia.org/",
    lisensi: "CC BY-SA 4.0",
    jenis: "ensiklopedia",
    dipakai: { id: "Markas, alutsista, insiden", en: "Bases, equipment, incidents" },
  },
];

const BULAN: Record<Lang, string[]> = {
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

const LABEL = {
  tanpaTahun: { id: "t.t.", en: "n.d." },
  perangkat: { id: "Perangkat lunak", en: "Computer software" },
  aplikasi: { id: "Aplikasi web", en: "Web app" },
  diakses: { id: "diakses", en: "accessed" },
} as const;

/** Tanggal (zona WIB) dalam bentuk panjang: "8 Desember 2026" / "December 8, 2026". */
export function tanggalPanjang(ms: number, lang: Lang): string {
  const d = new Date(ms + 7 * 3_600_000);
  const [hari, bulan, tahun] = [d.getUTCDate(), BULAN[lang][d.getUTCMonth()], d.getUTCFullYear()];
  return lang === "id" ? `${hari} ${bulan} ${tahun}` : `${bulan} ${hari}, ${tahun}`;
}

/** "2026-12-08" menurut WIB, untuk catatan BibTeX. */
export function tanggalIso(ms: number): string {
  return new Date(ms + 7 * 3_600_000).toISOString().slice(0, 10);
}

/** Kunci BibTeX dari teks bebas: huruf kecil ASCII tanpa spasi/tanda baca, ditambah tahun bila ada. */
export function buatKunci(teks: string, tahun?: number): string {
  const dasar =
    teks
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "") || "sumber";
  return tahun ? `${dasar}${tahun}` : dasar;
}

const KHUSUS_BIBTEX: Record<string, string> = {
  "\\": "\\textbackslash{}",
  "{": "\\{",
  "}": "\\}",
  "&": "\\&",
  "%": "\\%",
  $: "\\$",
  "#": "\\#",
  _: "\\_",
  "~": "\\textasciitilde{}",
  "^": "\\textasciicircum{}",
};

/** Lindungi karakter khusus LaTeX agar berkas .bib tetap bisa dikompilasi. */
export function escapeBibtex(teks: string): string {
  return Array.from(teks, (c) => KHUSUS_BIBTEX[c] ?? c).join("");
}

function titik(teks: string): string {
  const t = teks.trim();
  return /[.?!]$/.test(t) ? t : `${t}.`;
}

/** Kutipan APA satu sumber data. Tanpa `diakses`, tanggal akses tidak ditulis. */
export function apaSumber(s: SumberData, lang: Lang, diakses?: number): string {
  const tahun = s.tahun ? String(s.tahun) : LABEL.tanpaTahun[lang];
  const awal = `${titik(s.penerbit)} (${tahun}). ${titik(`${s.judul} [${JENIS[s.jenis][lang]}]`)}`;
  if (diakses === undefined) return `${awal} ${s.url}`;
  return lang === "id"
    ? `${awal} Diakses ${tanggalPanjang(diakses, lang)}, dari ${s.url}`
    : `${awal} Retrieved ${tanggalPanjang(diakses, lang)}, from ${s.url}`;
}

/** Kutipan APA untuk Eye of Garuda sendiri (kode di GitHub + aplikasi web). */
export function apaProyek(lang: Lang, diakses?: number, p: Proyek = PROYEK): string {
  const teks = `${titik(p.penulis)} (${p.tahun}). ${titik(`${p.judul} [${LABEL.perangkat[lang]}]`)} GitHub. ${p.repo}. ${LABEL.aplikasi[lang]}: ${p.aplikasi}`;
  return diakses === undefined ? `${teks}.` : `${teks} (${LABEL.diakses[lang]} ${tanggalPanjang(diakses, lang)}).`;
}

function entri(kunci: string, kolom: [string, string][]): string {
  return `@misc{${kunci},\n${kolom.map(([n, v]) => `  ${n} = {${v}}`).join(",\n")}\n}`;
}

/** Entri BibTeX @misc untuk satu sumber; penerbit lembaga dibungkus kurung ganda. */
export function bibtexSumber(s: SumberData, diakses?: number): string {
  const kolom: [string, string][] = [
    ["author", `{${escapeBibtex(s.penerbit)}}`],
    ["title", escapeBibtex(s.judul)],
  ];
  if (s.tahun) kolom.push(["year", String(s.tahun)]);
  kolom.push(["howpublished", `\\url{${s.url}}`]);
  const catatan = [JENIS[s.jenis].en];
  if (s.lisensi) catatan.push(`License: ${escapeBibtex(s.lisensi)}`);
  if (diakses !== undefined) catatan.push(`Accessed ${tanggalIso(diakses)}`);
  kolom.push(["note", catatan.join(". ")]);
  return entri(s.kunci, kolom);
}

/** Entri BibTeX untuk Eye of Garuda sendiri. */
export function bibtexProyek(diakses?: number, p: Proyek = PROYEK): string {
  let catatan = `Software, ${escapeBibtex(p.lisensi)} License. Web app: \\url{${p.aplikasi}}`;
  if (diakses !== undefined) catatan += `. Accessed ${tanggalIso(diakses)}`;
  return entri(buatKunci(p.judul, p.tahun), [
    ["author", escapeBibtex(p.penulis)],
    ["title", escapeBibtex(p.judul)],
    ["year", String(p.tahun)],
    ["howpublished", `\\url{${p.repo}}`],
    ["note", catatan],
  ]);
}

export function kutipanProyek(gaya: GayaKutipan, lang: Lang, diakses?: number): string {
  return gaya === "apa" ? apaProyek(lang, diakses) : bibtexProyek(diakses);
}

/** Semua sumber, satu per paragraf, dalam gaya yang dipilih. */
export function kutipanSumber(gaya: GayaKutipan, lang: Lang, diakses?: number, daftar: SumberData[] = SUMBER): string {
  return daftar.map((s) => (gaya === "apa" ? apaSumber(s, lang, diakses) : bibtexSumber(s, diakses))).join("\n\n");
}

/** Isi berkas .bib siap unduh: proyek lalu semua sumber datanya. */
export function berkasBib(diakses?: number): string {
  return [`% ${PROYEK.judul} and its data sources (${PROYEK.repo})`, bibtexProyek(diakses), kutipanSumber("bibtex", "en", diakses)].join("\n\n") + "\n";
}

export const NAMA_BERKAS_BIB = "sitasi_eye-of-garuda.bib";

/** Masalah pada metadata sumber (kosong berarti rapi). */
export function periksaSumber(daftar: SumberData[] = SUMBER): string[] {
  const masalah: string[] = [];
  const terlihat = new Set<string>();
  for (const s of daftar) {
    if (!/^[a-z0-9]+$/.test(s.kunci)) masalah.push(`kunci "${s.kunci}" harus huruf kecil/angka tanpa spasi`);
    if (terlihat.has(s.kunci)) masalah.push(`kunci "${s.kunci}" dipakai lebih dari sekali`);
    terlihat.add(s.kunci);
    if (!s.judul.trim() || !s.penerbit.trim()) masalah.push(`${s.kunci}: judul dan penerbit wajib diisi`);
    if (!/^https?:\/\/\S+$/.test(s.url)) masalah.push(`${s.kunci}: tautan harus diawali http:// atau https://`);
    if (s.tahun !== undefined && (s.tahun < 1900 || s.tahun > 2100)) masalah.push(`${s.kunci}: tahun ${s.tahun} di luar rentang wajar`);
  }
  return masalah;
}

function yaml(teks: string): string {
  return `"${teks.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

export const PESAN_CFF =
  "If you use this app, its code, or its numbers, please cite it as below and credit the original data sources listed in references.";

/** Isi CITATION.cff (Citation File Format 1.2.0) yang dibaca GitHub untuk tombol "Cite this repository". */
export function teksCff(p: Proyek = PROYEK, daftar: SumberData[] = SUMBER): string {
  const baris = [
    "cff-version: 1.2.0",
    `message: ${yaml(PESAN_CFF)}`,
    "type: software",
    `title: ${yaml(p.judul)}`,
    `abstract: ${yaml(p.ringkasan)}`,
    "authors:",
    `  - alias: ${yaml(p.penulis)}`,
    `repository-code: ${yaml(p.repo)}`,
    `url: ${yaml(p.aplikasi)}`,
    `license: ${p.lisensi}`,
    `date-released: ${yaml(p.rilis)}`,
  ];
  if (p.kataKunci.length) baris.push("keywords:", ...p.kataKunci.map((k) => `  - ${yaml(k)}`));
  if (daftar.length) {
    baris.push("references:");
    for (const s of daftar) {
      baris.push("  - type: data", `    title: ${yaml(s.judul)}`, "    authors:", `      - name: ${yaml(s.penerbit)}`, `    url: ${yaml(s.url)}`);
      if (s.tahun) baris.push(`    year: ${s.tahun}`);
    }
  }
  return baris.join("\n") + "\n";
}

export function jenisSumber(s: SumberData, lang: Lang): string {
  return JENIS[s.jenis][lang];
}
