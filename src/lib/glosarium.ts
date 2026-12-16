/**
 * Glosarium istilah yang muncul di peta, panel detail, dan briefing (dua bahasa).
 *
 * Banyak singkatan pertahanan dan teknis (ADS-B, TLE, ALKI, Lantamal, TIV) tampil tanpa penjelasan;
 * glosarium ini memberi definisi singkat yang bisa dicari dari panel bantuan.
 */

import { terjemah, type Lang } from "./i18n";
import { lapisanDariId, type LayerDef, type LayerId } from "./layers";

export interface EntriGlosarium {
  /** Id stabil (huruf kecil, tanpa spasi). */
  kunci: string;
  istilah: { id: string; en: string };
  arti: { id: string; en: string };
  /** Lapisan peta tempat istilah ini paling sering terlihat. */
  lapisan?: LayerId;
}

export const GLOSARIUM: EntriGlosarium[] = [
  {
    kunci: "adsb",
    istilah: { id: "ADS-B", en: "ADS-B" },
    arti: {
      id: "Automatic Dependent Surveillance-Broadcast: pesawat memancarkan posisi, ketinggian, dan kecepatannya sendiri. Pesawat yang mematikan transponder tidak terlihat.",
      en: "Automatic Dependent Surveillance-Broadcast: aircraft broadcast their own position, altitude and speed. Aircraft with the transponder off stay invisible.",
    },
    lapisan: "pesawat",
  },
  {
    kunci: "ais",
    istilah: { id: "AIS", en: "AIS" },
    arti: {
      id: "Automatic Identification System: kapal memancarkan identitas, posisi, kecepatan, dan haluan lewat radio VHF.",
      en: "Automatic Identification System: ships broadcast identity, position, speed and heading over VHF radio.",
    },
    lapisan: "kapal",
  },
  {
    kunci: "mmsi",
    istilah: { id: "MMSI", en: "MMSI" },
    arti: {
      id: "Maritime Mobile Service Identity, nomor sembilan digit untuk setiap kapal. Tiga digit pertama menunjukkan negara bendera.",
      en: "Maritime Mobile Service Identity, a nine-digit number for each ship. The first three digits identify the flag state.",
    },
    lapisan: "kapal",
  },
  {
    kunci: "tle",
    istilah: { id: "TLE", en: "TLE" },
    arti: {
      id: "Two-Line Element: dua baris angka yang menggambarkan orbit satelit pada satu waktu, dibagikan publik oleh CelesTrak.",
      en: "Two-Line Element: two lines of numbers describing a satellite's orbit at one moment, published by CelesTrak.",
    },
    lapisan: "satelit",
  },
  {
    kunci: "sgp4",
    istilah: { id: "SGP4", en: "SGP4" },
    arti: {
      id: "Model standar untuk menghitung posisi satelit dari TLE. Di aplikasi ini dijalankan langsung di browser.",
      en: "The standard model for computing a satellite's position from a TLE. Here it runs right in your browser.",
    },
    lapisan: "satelit",
  },
  {
    kunci: "orbit",
    istilah: { id: "LEO / MEO / GEO", en: "LEO / MEO / GEO" },
    arti: {
      id: "Kelas orbit: rendah (di bawah ±2.000 km, satelit pencitraan), menengah (satelit navigasi seperti GPS), dan geostasioner (±35.786 km, terlihat diam dari bumi).",
      en: "Orbit classes: low (below ~2,000 km, imaging satellites), medium (navigation satellites such as GPS) and geostationary (~35,786 km, appearing fixed from the ground).",
    },
    lapisan: "satelit",
  },
  {
    kunci: "alki",
    istilah: { id: "ALKI", en: "Archipelagic sea lanes (ALKI)" },
    arti: {
      id: "Alur Laut Kepulauan Indonesia: tiga jalur yang boleh dilalui kapal dan pesawat asing untuk melintas, sesuai UNCLOS.",
      en: "Alur Laut Kepulauan Indonesia: three lanes where foreign ships and aircraft may transit the archipelago under UNCLOS.",
    },
    lapisan: "alki",
  },
  {
    kunci: "zee",
    istilah: { id: "ZEE", en: "EEZ" },
    arti: {
      id: "Zona Ekonomi Eksklusif: laut sampai 200 mil laut dari garis pangkal, tempat negara berhak atas ikan, minyak, dan gas.",
      en: "Exclusive Economic Zone: sea up to 200 nautical miles from the baseline where a state holds rights to fish, oil and gas.",
    },
    lapisan: "zee",
  },
  {
    kunci: "garis-putus",
    istilah: { id: "Sembilan garis putus", en: "Nine-dash line" },
    arti: {
      id: "Garis klaim China di Laut China Selatan. Ujung selatannya tumpang tindih dengan ZEE Indonesia di utara Natuna.",
      en: "China's claim line in the South China Sea. Its southern tip overlaps Indonesia's EEZ north of Natuna.",
    },
    lapisan: "zee",
  },
  {
    kunci: "pulau-terluar",
    istilah: { id: "Pulau terluar", en: "Outer islands" },
    arti: {
      id: "Pulau yang menjadi titik garis pangkal batas wilayah Indonesia; sebagian dijaga pos TNI.",
      en: "Islands that anchor Indonesia's territorial baselines; some are guarded by TNI posts.",
    },
    lapisan: "batas",
  },
  {
    kunci: "plbn",
    istilah: { id: "PLBN", en: "PLBN (border post)" },
    arti: {
      id: "Pos Lintas Batas Negara: gerbang resmi di perbatasan darat, misalnya dengan Malaysia, Timor-Leste, dan Papua Nugini.",
      en: "Pos Lintas Batas Negara: official land border crossings, e.g. with Malaysia, Timor-Leste and Papua New Guinea.",
    },
    lapisan: "batas",
  },
  {
    kunci: "kogabwilhan",
    istilah: { id: "Kogabwilhan", en: "Kogabwilhan" },
    arti: {
      id: "Komando Gabungan Wilayah Pertahanan: tiga komando gabungan TNI yang membagi Indonesia menjadi wilayah barat, tengah, dan timur.",
      en: "Joint Regional Defence Command: three TNI joint commands splitting Indonesia into western, central and eastern regions.",
    },
    lapisan: "tni",
  },
  {
    kunci: "lantamal",
    istilah: { id: "Lantamal", en: "Lantamal" },
    arti: {
      id: "Pangkalan Utama TNI AL: pangkalan angkatan laut tingkat utama yang mendukung kapal perang di wilayahnya.",
      en: "Main Navy Base: a primary Indonesian Navy base supporting warships in its region.",
    },
    lapisan: "tni",
  },
  {
    kunci: "lanud",
    istilah: { id: "Lanud", en: "Lanud" },
    arti: {
      id: "Pangkalan Udara TNI AU. Radius tempur di peta digambar dari pangkalan seperti ini.",
      en: "Indonesian Air Force air base. Combat radius circles on the map are drawn from bases like these.",
    },
    lapisan: "tni",
  },
  {
    kunci: "radius-tempur",
    istilah: { id: "Radius tempur", en: "Combat radius" },
    arti: {
      id: "Jarak terjauh yang bisa dicapai pesawat tempur untuk menjalankan misi lalu kembali ke pangkalan tanpa isi bahan bakar.",
      en: "The farthest distance a combat aircraft can fly to a mission and return to base without refuelling.",
    },
    lapisan: "radius",
  },
  {
    kunci: "landing-station",
    istilah: { id: "Landing station", en: "Landing station" },
    arti: {
      id: "Stasiun di pantai tempat kabel bawah laut naik ke darat. Titik rawan karena banyak kabel bertemu di satu lokasi.",
      en: "The coastal station where an undersea cable comes ashore. A weak point because many cables meet in one place.",
    },
    lapisan: "kabel",
  },
  {
    kunci: "sipri",
    istilah: { id: "SIPRI", en: "SIPRI" },
    arti: {
      id: "Stockholm International Peace Research Institute, sumber data belanja militer dan transfer senjata dunia.",
      en: "Stockholm International Peace Research Institute, the source for world military spending and arms transfer data.",
    },
    lapisan: "sipri",
  },
  {
    kunci: "tiv",
    istilah: { id: "TIV", en: "TIV" },
    arti: {
      id: "Trend-Indicator Value dari SIPRI: ukuran volume transfer senjata berdasarkan kemampuan militernya, bukan harga jual.",
      en: "SIPRI's Trend-Indicator Value: a measure of arms transfer volume based on military capability, not sale price.",
    },
    lapisan: "sipri",
  },
  {
    kunci: "alutsista",
    istilah: { id: "Alutsista", en: "Alutsista (major equipment)" },
    arti: {
      id: "Alat utama sistem senjata, misalnya pesawat tempur, kapal perang, kapal selam, dan tank.",
      en: "Indonesian term for major weapon systems, such as fighter jets, warships, submarines and tanks.",
    },
  },
  {
    kunci: "osint",
    istilah: { id: "OSINT", en: "OSINT" },
    arti: {
      id: "Open Source Intelligence: analisis dari data terbuka seperti sinyal publik, citra satelit, dan dokumen resmi. Seluruh peta ini dibangun dengan cara itu.",
      en: "Open Source Intelligence: analysis built from open data such as public signals, satellite imagery and official documents. This whole map is built that way.",
    },
  },
  {
    kunci: "bibtex",
    istilah: { id: "BibTeX", en: "BibTeX" },
    arti: {
      id: "Format daftar pustaka untuk LaTeX: satu entri @misc{...} per sumber. Panel data (D) bisa mengunduh semua kutipan Eye of Garuda dan sumber datanya sebagai berkas .bib.",
      en: "Bibliography format for LaTeX: one @misc{...} entry per source. The data panel (D) can download every citation for Eye of Garuda and its data sources as a .bib file.",
    },
  },
  {
    kunci: "delta",
    istilah: { id: "Delta (Δ)", en: "Delta (Δ)" },
    arti: {
      id: "Selisih antara nilai baru dan nilai lama. Di panel data (D), bagian Apa yang berubah menulis delta bertanda (+212, −3) antara data live di cabang data dan salinan bawaan situs.",
      en: "The difference between a new value and an old one. In the data panel (D), the What changed section shows a signed delta (+212, −3) between live data on the data branch and the copy bundled with the site.",
    },
  },
  {
    kunci: "cff",
    istilah: { id: "CFF (Citation File Format)", en: "CFF (Citation File Format)" },
    arti: {
      id: "Berkas CITATION.cff di akar repo yang menjelaskan cara mengutip perangkat lunak. GitHub membacanya untuk tombol Cite this repository.",
      en: "A CITATION.cff file at the repo root describing how to cite the software. GitHub reads it for the Cite this repository button.",
    },
  },
  {
    kunci: "rasio",
    istilah: { id: "Rasio", en: "Ratio" },
    arti: {
      id: "Hasil bagi dua angka sejenis, misalnya belanja militer Singapura dibagi Indonesia. Di panel data (D), bagian Bandingkan dua negara menulis rasio seperti 1,4× supaya beda skala langsung terbaca tanpa menghitung sendiri.",
      en: "One quantity divided by another of the same kind, such as Singapore's military spending divided by Indonesia's. In the data panel (D), the Compare two countries section writes ratios like 1.4× so the gap is readable without doing the maths.",
    },
  },
  {
    kunci: "pangsa",
    istilah: { id: "Pangsa", en: "Share" },
    arti: {
      id: "Bagian satu pemasok dari total impor senjata dalam satu periode, dalam persen. Di panel data (D), bagian Bandingkan dua periode menulis pangsa tiap pemasok di periode A dan B supaya pergeseran pemasok utama terlihat tanpa menghitung sendiri.",
      en: "One supplier's slice of total arms imports in a period, in percent. In the data panel (D), the Compare two periods section shows each supplier's share in period A and B so shifts between main suppliers are visible without doing the maths.",
    },
    lapisan: "sipri",
  },
  {
    kunci: "kamus-data",
    istilah: { id: "Kamus data", en: "Data dictionary" },
    arti: {
      id: "Daftar yang menjelaskan setiap kolom sebuah tabel: jenisnya (angka, tanggal, kategori, teks), berapa baris yang terisi, berapa nilai uniknya, rentangnya, dan contoh isinya. Di panel data (D), bagian Kamus data membuatnya langsung dari tabel anggaran, kawasan, dan alutsista yang sedang ditampilkan, dan bisa diunduh sebagai Markdown atau CSV.",
      en: "A list describing every column of a table: its type (number, date, category, text), how many rows are filled, how many unique values it has, its range and sample values. In the data panel (D), the Data dictionary section builds it straight from the budget, regional and equipment tables on display, downloadable as Markdown or CSV.",
    },
  },
  {
    kunci: "klasemen",
    istilah: { id: "Klasemen", en: "Leaderboard" },
    arti: {
      id: "Daftar kelompok yang diurutkan menurut satu angka, seperti tabel liga. Di panel data (D), bagian Klasemen lapisan mengurutkan markas TNI per provinsi, pangkalan asing per negara operator, dan sebagainya dengan peringkat kompetisi: nilai sama berbagi posisi dan posisi berikutnya dilompati (1, 1, 3).",
      en: "A list of groups sorted by one number, like a league table. In the data panel (D), the Layer leaderboard section sorts TNI bases by province, foreign bases by operating country and so on with competition ranking: equal values share a position and the next one is skipped (1, 1, 3).",
    },
    lapisan: "asing",
  },
  {
    kunci: "penyaring",
    istilah: { id: "Penyaring", en: "Filter" },
    arti: {
      id: "Aturan yang hanya meloloskan baris atau titik yang memenuhi syarat tertentu: angka dalam rentang, nilai dari daftar pilihan, atau teks yang memuat potongan kata. Di panel data (D), bagian Penyaring lapisan menyaring markas TNI, pangkalan asing, bandara, pelabuhan, dan kapal selam menurut propertinya; semua syarat berlaku sekaligus dan titik yang nilainya kosong tidak pernah lolos.",
      en: "A rule that keeps only the rows or points meeting given conditions: a number within a range, a value from a chosen list, or text containing part of a word. In the data panel (D), the Layer filter section filters TNI bases, foreign bases, airports, ports and submarines by their properties; all conditions apply together and points with an empty value never pass.",
    },
    lapisan: "pelabuhan",
  },
];

/** Huruf kecil, tanpa aksen, spasi dirapikan: "  Zóna  EKONOMI " -> "zona ekonomi". */
export function normalkan(teks: string | null | undefined): string {
  return String(teks ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Entri yang cocok dengan kueri. Cocok di nama istilah (bahasa mana pun, jadi "EEZ" tetap menemukan ZEE
 * di mode Indonesia) didahulukan, lalu cocok di penjelasan bahasa aktif. Masing-masing urut abjad.
 * Kueri kosong mengembalikan semua entri urut abjad.
 */
export function cariIstilah(kueri: string, lang: Lang, daftar: EntriGlosarium[] = GLOSARIUM): EntriGlosarium[] {
  const urut = [...daftar].sort((a, b) => normalkan(a.istilah[lang]).localeCompare(normalkan(b.istilah[lang])));
  const k = normalkan(kueri);
  if (!k) return urut;
  const diNama = (e: EntriGlosarium) => normalkan(e.istilah.id).includes(k) || normalkan(e.istilah.en).includes(k);
  return [...urut.filter(diNama), ...urut.filter((e) => !diNama(e) && normalkan(e.arti[lang]).includes(k))];
}

/** Keterangan jumlah hasil di bawah kotak cari: "3 dari 20 istilah", atau pesan kosong. */
export function ringkasHasil(jumlah: number, total: number, lang: Lang): string {
  return jumlah === 0 ? terjemah(lang, "glossary_empty") : terjemah(lang, "glossary_count", { n: jumlah, total });
}

/** Glosarium lengkap sebagai Markdown (urut abjad bahasa aktif), untuk diunduh atau ditempel ke catatan. */
export function glosariumMarkdown(lang: Lang, daftar: EntriGlosarium[] = GLOSARIUM): string {
  const baris = [`# Eye of Garuda · ${terjemah(lang, "glossary_title")}`, ""];
  for (const e of cariIstilah("", lang, daftar)) baris.push(`- **${e.istilah[lang]}**: ${e.arti[lang]}`);
  return baris.join("\n") + "\n";
}

/** Nama berkas unduhan: glosarium-eye-of-garuda.md / glossary-eye-of-garuda.md. */
export function namaBerkasGlosarium(lang: Lang): string {
  return lang === "id" ? "glosarium-eye-of-garuda.md" : "glossary-eye-of-garuda.md";
}

/** Teks untuk tombol salin satu istilah: "ADS-B: definisi… (Eye of Garuda)". */
export function teksSalinIstilah(e: EntriGlosarium, lang: Lang): string {
  return `${e.istilah[lang]}: ${e.arti[lang]} (Eye of Garuda)`;
}

/** Lapisan peta yang terkait dengan istilah, untuk tombol "tampilkan di peta"; null jika tidak ada. */
export function lapisanIstilah(e: EntriGlosarium): LayerDef | null {
  return e.lapisan ? (lapisanDariId(e.lapisan) ?? null) : null;
}

// "apa itu X", "arti X", "X itu apa", "what is X", "what does X mean", "meaning of X", "define X"
const POLA_DEFINISI =
  /\b(apa (itu|arti|maksud|kepanjangan)|arti(nya)?|maksud(nya)?|singkatan|kepanjangan|definisi|itu apa|what('s| is| are| does)|meaning|stands? for|define|definition)\b/;

/** Nama-nama yang mewakili satu istilah: "Archipelagic sea lanes (ALKI)" -> ["archipelagic sea lanes", "alki"]. */
function namaIstilah(e: EntriGlosarium): string[] {
  const nama = new Set<string>();
  for (const t of [e.istilah.id, e.istilah.en]) {
    for (const bagian of t.split(/\s*[/()]\s*/)) {
      const n = normalkan(bagian);
      if (n.length >= 2) {
        nama.add(n);
        nama.add(n.replace(/-/g, ""));
      }
    }
  }
  return [...nama];
}

function adaKata(teks: string, kata: string): boolean {
  const lolos = kata.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${lolos}($|[^a-z0-9])`).test(teks);
}

/**
 * Jawaban asisten untuk pertanyaan definisi ("apa itu ALKI?", "what does TLE mean?") langsung dari glosarium,
 * tanpa AI. Pertanyaan lain mengembalikan null supaya FAQ biasa yang menjawab.
 */
export function jawabIstilah(pertanyaan: string, lang: Lang): { teks: string; terbang?: string; lapisan?: LayerId } | null {
  const q = normalkan(pertanyaan).replace(/[?!.,]+/g, " ");
  if (!POLA_DEFINISI.test(q)) return null;
  let terbaik: EntriGlosarium | null = null;
  let panjang = 0;
  for (const e of GLOSARIUM) {
    for (const n of namaIstilah(e)) {
      if (n.length > panjang && adaKata(q, n)) {
        terbaik = e;
        panjang = n.length;
      }
    }
  }
  if (!terbaik) return null;
  return { teks: `**${terbaik.istilah[lang]}**: ${terbaik.arti[lang]}`, lapisan: terbaik.lapisan };
}

/** Istilah yang terkait dengan satu lapisan (urut abjad), untuk bagian "istilah terkait" di panel detail. */
export function istilahUntukLapisan(lapisan: string, lang: Lang, daftar: EntriGlosarium[] = GLOSARIUM): EntriGlosarium[] {
  return cariIstilah("", lang, daftar).filter((e) => e.lapisan === lapisan);
}
