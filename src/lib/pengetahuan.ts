/**
 * Pengetahuan dasar tentang Eye of Garuda untuk asisten obrolan: daftar pintasan (ikut masuk system prompt,
 * lihat chat/prompt.ts) dan FAQ cadangan di browser kalau layanan AI tidak tersedia (kunci belum dipasang
 * atau kuota habis).
 */

import type { Lang } from "./i18n";

export const PINTASAN_TEKS = [
  ["Ctrl K", "cari entitas / search"],
  ["T", "briefing sinematik / cinematic briefing"],
  ["W", "War Room: pilih simulasi (Natuna, Cable Cut, Nuclear) / pick a simulation"],
  ["O", "jadwal lintasan satelit di atas Indonesia / satellite pass schedule"],
  ["R", "kembali ke Indonesia / reset view"],
  ["F", "layar penuh / fullscreen"],
  ["L", "ganti bahasa / language"],
  ["S", "peta ↔ citra satelit / map ↔ imagery"],
  ["G", "globe 3D ↔ datar 2D"],
  ["D", "panel data & anggaran / data panel"],
  ["C", "buka asisten ini / open this assistant"],
  ["I", "tip harian / tip of the day"],
  ["1-9 0 - = [ ] ;", "nyalakan/matikan lapisan / toggle layers"],
  ["?", "bantuan / help"],
  ["Esc", "tutup / close"],
];

export interface Faq {
  kunci: string[];
  jawab: { id: string; en: string };
  terbang?: string;
  lapisan?: string;
}

/** FAQ cadangan tanpa AI. Dicocokkan dengan kata kunci sederhana. */
export const FAQ: Faq[] = [
  {
    kunci: ["apa ini", "what is", "eye of garuda", "tentang", "about", "fungsi", "purpose"],
    jawab: {
      id: "Eye of Garuda adalah globe 3D interaktif yang memetakan postur pertahanan Indonesia dari data publik: markas TNI, pangkalan asing di kawasan, pulau terluar, ALKI, kabel bawah laut, bandara, pelabuhan, pesawat militer live, satelit, kapal AIS, ZEE, radius tempur, dan impor senjata SIPRI.",
      en: "Eye of Garuda is an interactive 3D globe mapping Indonesia's defence posture from public data: TNI bases, foreign bases, outer islands, sea lanes, undersea cables, airports, ports, live military aircraft, satellites, AIS ships, EEZ, combat radius and SIPRI arms imports.",
    },
  },
  {
    kunci: ["satelit", "satellite", "orbit", "leo", "geo", "meo"],
    jawab: {
      id: "Lapisan Satelit strategis (tombol 8) memuat satelit militer, pengintai, dan satelit Indonesia dari TLE CelesTrak, dipropagasi SGP4 langsung di browser. Merah = militer asing, kuning = pengintai sipil/komersial asing, hijau = Indonesia. Tinggi di atas globe dipadatkan agar LEO, MEO, GEO terlihat berbeda. Klik satelit untuk melihat kelas orbit, kecepatan, periode, dan garis orbit penuh.",
      en: "The Strategic satellites layer (key 8) loads military, reconnaissance and Indonesian satellites from CelesTrak TLEs, propagated with SGP4 in your browser. Red = foreign military, amber = foreign civilian/commercial recon, green = Indonesian. Heights are compressed so LEO, MEO and GEO look different. Click a satellite for orbit class, speed, period and its full orbit line.",
    },
    lapisan: "satelit",
  },
  {
    kunci: ["pesawat", "aircraft", "ads-b", "adsb", "plane", "jet", "helikopter", "helicopter", "tanker"],
    jawab: {
      id: "Lapisan pesawat & helikopter (tombol 7) memakai ADS-B militer dari adsb.lol dan airplanes.live, diperbarui tiap 10 detik dan diekstrapolasi tiap frame. Ikonnya dibedakan: tempur, helikopter (rotor berputar), tanker, angkut, intai. Labelnya memuat negara operator, misalnya \"RCH123 (USA)\". Catatan: hanya pesawat yang memancarkan ADS-B yang terlihat; banyak jet tempur terbang gelap.",
      en: "The aircraft & helicopter layer (key 7) uses military ADS-B from adsb.lol and airplanes.live, refreshed every 10 s and extrapolated every frame. Icons distinguish fighters, helicopters (spinning rotor), tankers, transports and recon. Labels carry the operator country, e.g. \"RCH123 (USA)\". Note: only aircraft broadcasting ADS-B are visible; many fighters fly dark.",
    },
    lapisan: "pesawat",
  },
  {
    kunci: ["kapal", "ship", "ais", "vessel", "tanker"],
    jawab: {
      id: "Lapisan kapal (tombol 6) menggabungkan stream AIS live dari aisstream.io (kapal dengan cincin LIVE, diperbarui tiap menit saat kunci terpasang) dengan snapshot tiap 30 menit dari GitHub Actions, lalu posisinya diekstrapolasi dari haluan dan kecepatan. Cakupan tipis di luar Singapura/Batam, dan kapal perang sering mematikan AIS.",
      en: "The ships layer (key 6) merges a live AIS stream from aisstream.io (ships with a LIVE ring, refreshed every minute when the key is set) with a 30-minute snapshot from GitHub Actions, extrapolating positions from course and speed. Coverage is thin outside Singapore/Batam, and warships often switch AIS off.",
    },
    lapisan: "kapal",
  },
  {
    kunci: ["natuna", "sembilan garis", "nine-dash", "nine dash", "zee", "eez", "klaim", "claim"],
    jawab: {
      id: "Lapisan ZEE (tombol 9) menampilkan ZEE Indonesia (Marine Regions) dan sembilan garis putus China yang digambar ilustratif. Area tumpang tindih di Laut Natuna Utara disorot. Tekan W untuk simulasi skenario fiktif di area itu.",
      en: "The EEZ layer (key 9) shows Indonesia's EEZ (Marine Regions) and an illustrative nine-dash line. The overlap in the North Natuna Sea is highlighted. Press W for a fictional scenario simulation there.",
    },
    terbang: "Natuna",
    lapisan: "zee",
  },
  {
    kunci: ["skenario", "scenario", "simulasi", "simulation", "perang", "war", "rudal", "missile", "war room"],
    jawab: {
      id: "Tekan W (atau ikon pedang di kanan atas) untuk War Room dengan tiga simulasi: \"North Natuna Sea Crisis\" (kapal, pesawat, rudal), \"Cable Cut: Singapore Strait\" (kabel putus, reroute internet, kapal reparasi), dan \"Nuclear War\" (ICBM, ledakan, EMP, fallout, dampak pangan & BBM). Tiap fase punya jarak, waktu, kesimpulan, dan saran; bisa diekspor .md/.png/video. Semuanya fiktif dan edukatif.",
      en: "Press W (or the swords icon, top right) for the War Room with three simulations: \"North Natuna Sea crisis\" (ships, aircraft, missiles), \"Cable Cut: Singapore Strait\" (severed cables, internet rerouting, repair ships) and \"Nuclear exchange and Indonesia\" (ICBMs, detonations, EMP, fallout, food & fuel impact). Each phase has distances, timings, conclusions and recommendations; export as .md/.png/video. Entirely fictional and educational.",
    },
  },
  {
    kunci: ["nuklir", "nuclear", "bom", "bomb", "emp", "fallout", "icbm"],
    jawab: {
      id: "Skenario \"Nuclear War\" (W, lalu pilih Nuclear) menggambarkan pertukaran nuklir hipotetis antara kekuatan besar di kawasan: peluncuran dari kapal selam dan silo, ledakan dengan cincin bola api/5 psi/luka bakar, EMP ketinggian tinggi yang mengganggu satelit dan jaringan listrik, awan fallout mengikuti angin, lalu dampak pangan dan BBM ke Indonesia yang tidak jadi sasaran. Fiktif, angka dari literatur publik.",
      en: "The \"Nuclear exchange and Indonesia\" scenario (W, then Nuclear) depicts a hypothetical exchange between major powers in the region: submarine and silo launches, detonations with fireball/5 psi/burn rings, a high-altitude EMP disrupting satellites and grids, fallout clouds following the wind, then food and fuel impacts on an Indonesia that was never a target. Fictional, figures from public literature.",
    },
  },
  {
    kunci: ["kapal selam", "submarine", "kapalselam", "nagapasa", "scorpene"],
    jawab: {
      id: "Lapisan kapal selam (tombol ;) menampilkan 16 pangkalan induk kapal selam di kawasan beserta jumlah dan kelasnya: Indonesia (Surabaya, Palu), Singapura, Malaysia, Vietnam, Australia, China (Yulin), India, AS (Guam), Jepang, Korea Selatan, Taiwan, Pakistan, Bangladesh, Myanmar, Thailand (rencana). Posisi kapal selam di laut tidak bisa dilacak live oleh siapa pun dengan data publik.",
      en: "The submarine layer (key ;) shows 16 submarine home ports in the region with fleet size and class: Indonesia (Surabaya, Palu), Singapore, Malaysia, Vietnam, Australia, China (Yulin), India, US (Guam), Japan, South Korea, Taiwan, Pakistan, Bangladesh, Myanmar, Thailand (planned). Submarines at sea cannot be tracked live by anyone with public data.",
    },
    lapisan: "kapalselam",
  },
  {
    kunci: ["lintasan", "pass", "lewat", "overpass", "jadwal", "schedule", "kapan satelit"],
    jawab: {
      id: "Tekan O (atau ikon orbit di kanan atas) untuk jadwal lintasan: satelit strategis LEO mana yang sedang di atas Indonesia dan yang akan lewat 12 jam ke depan, dengan jam masuk (Z/WIB), lama, ketinggian, dan arah. Dihitung SGP4 di browser dari TLE harian. Klik baris untuk terbang ke satelitnya.",
      en: "Press O (or the orbit icon, top right) for the pass schedule: which LEO strategic satellites are over Indonesia now and which pass in the next 12 hours, with entry time (Z/WIB), duration, altitude and direction. Computed with SGP4 in the browser from daily TLEs. Click a row to fly to that satellite.",
    },
    lapisan: "satelit",
  },
  {
    kunci: ["kabel", "cable", "internet", "landing"],
    jawab: {
      id: "Lapisan kabel (tombol 5) menampilkan 118 kabel bawah laut yang mendarat di atau melintasi Indonesia beserta landing station, dari TeleGeography lewat proyek cut-the-cable. Klik kabel untuk menyorotnya.",
      en: "The cable layer (key 5) shows 118 undersea cables landing in or crossing Indonesia plus landing stations, from TeleGeography via the cut-the-cable project. Click a cable to highlight it.",
    },
    lapisan: "kabel",
  },
  {
    kunci: ["markas", "tni", "kodam", "lanud", "lanal", "korem", "lantamal", "kodim", "yonif", "batalyon", "base"],
    jawab: {
      id: "Lapisan Markas TNI (tombol 1) memuat sekitar 200 markas utama (Mabes, Kogabwilhan, semua Kodam dan Korem, Lantamal dan Lanal, Koarmada, Lanud, Kopassus, Kostrad, Marinir) plus sekitar 700 Kodim dan Yonif. Titik dicocokkan ke lokasi OpenStreetMap lewat geocoder kalau ketemu; sisanya memakai pusat kota/kabupaten (ditandai di panel detail). Markas besar tampil dari jauh, Korem/Lanal muncul saat zoom, Kodim (titik) dan Yonif (cincin) baru muncul di zoom dekat. Gunakan Ctrl K untuk mencari nama satuan.",
      en: "The TNI bases layer (key 1) holds about 200 main bases (HQ, joint commands, all Kodam and Korem, Lantamal and Lanal, fleets, air bases, special forces, Kostrad, Marines) plus about 700 Kodim district commands and infantry battalions (Yonif). Points are snapped to OpenStreetMap locations via a geocoder when found; the rest use city or regency centres (flagged in the detail panel). Major HQs show from afar, Korem/Lanal appear as you zoom, Kodim (dots) and Yonif (rings) only show up close. Use Ctrl K to search a unit by name.",
    },
    lapisan: "tni",
  },
  {
    kunci: ["asing", "foreign", "china", "amerika", "us base", "australia", "spratly", "darwin", "changi"],
    jawab: {
      id: "Lapisan pangkalan asing (tombol 2) memuat sekitar 210 pangkalan AS, Australia, China (termasuk pos pulau buatan di Spratly), India, dan negara tetangga, dari Wikidata dan CSIS AMTI. Labelnya sengaja netral: sebagian besar milik negara mitra Indonesia.",
      en: "The foreign bases layer (key 2) holds about 210 US, Australian, Chinese (incl. Spratly outposts), Indian and neighbouring-country bases from Wikidata and CSIS AMTI. The label is deliberately neutral: most belong to Indonesia's partners.",
    },
    lapisan: "asing",
  },
  {
    kunci: ["bandara", "airport", "pelabuhan", "port", "harbour"],
    jawab: {
      id: "Bandara (tombol [) berasal dari OurAirports: bandara besar/sedang di kawasan plus lapangan udara militer. Pelabuhan (tombol ]) berasal dari Wikidata. Keduanya bisa dicari lewat Ctrl K.",
      en: "Airports (key [) come from OurAirports: large/medium airports in the region plus military airfields. Ports (key ]) come from Wikidata. Both are searchable with Ctrl K.",
    },
  },
  {
    kunci: ["sipri", "impor", "import", "senjata", "arms", "busur", "arc"],
    jawab: {
      id: "Lapisan SIPRI (tombol -) menggambar busur dari 25 negara pemasok senjata ke Indonesia, 2000–2025, diambil langsung dari SIPRI Arms Transfers Database dan diperbarui tiap bulan. Angkanya TIV (indikator volume), bukan harga. Panel legenda di kanan atas bisa dilipat.",
      en: "The SIPRI layer (key -) draws arcs from 25 arms suppliers to Indonesia, 2000–2025, pulled straight from the SIPRI Arms Transfers Database and refreshed monthly. Values are TIV (a volume indicator), not prices. The legend panel (top right) can be collapsed.",
    },
    lapisan: "sipri",
  },
  {
    kunci: ["radius", "jangkauan", "range", "rafale", "f-16", "su-30"],
    jawab: {
      id: "Radius tempur (tombol 0) adalah lingkaran jarak geometris Rafale, F-16, dan Su-30 dari tiap Lanud, dari angka publik, tanpa tanker dan tanpa profil misi. Klik lingkaran untuk menyorotnya.",
      en: "Combat radius (key 0) draws plain geometric circles for Rafale, F-16 and Su-30 reach from each air base, from public figures, without tankers or mission profiles. Click a circle to highlight it.",
    },
    lapisan: "radius",
  },
  {
    kunci: ["pintasan", "shortcut", "keyboard", "tombol", "cara pakai", "how to", "bantuan", "help"],
    jawab: {
      id: "Pintasan: Ctrl K cari, T briefing, W War Room, O jadwal satelit, R kembali ke Indonesia, F layar penuh, L bahasa, S peta/satelit, G 3D/2D, D panel data, C asisten, 1-9 0 - = [ ] ; lapisan, ? bantuan, Esc tutup. Klik objek apa pun untuk detailnya. Panduan singkat bisa diulang dari Bantuan.",
      en: "Shortcuts: Ctrl K search, T briefing, W War Room, O satellite passes, R reset to Indonesia, F fullscreen, L language, S map/imagery, G 3D/2D, D data panel, C assistant, 1-9 0 - = [ ] ; layers, ? help, Esc close. Click any object for details. The quick guide can be replayed from Help.",
    },
  },
  {
    kunci: ["sumber", "source", "data dari", "akurat", "accurate", "valid"],
    jawab: {
      id: "Semua data publik: Wikipedia, Wikidata, CSIS AMTI, OurAirports, TeleGeography, Marine Regions, CelesTrak, adsb.lol, aisstream.io, SIPRI. Koordinat adalah perkiraan lokasi umum, bukan data operasional. Rincian ada di data/SUMBER_DATA.md di repositori.",
      en: "All data is public: Wikipedia, Wikidata, CSIS AMTI, OurAirports, TeleGeography, Marine Regions, CelesTrak, adsb.lol, aisstream.io, SIPRI. Coordinates are approximate public locations, not operational data. Details in data/SUMBER_DATA.md in the repository.",
    },
  },
  {
    kunci: ["lambat", "slow", "lag", "hp", "ponsel", "mobile", "phone"],
    jawab: {
      id: "Di HP, matikan beberapa lapisan berat (bandara, pelabuhan, SIPRI) lewat chip di bawah. Satelit dan pesawat digambar di kanvas terpisah supaya ringan. Mode 2D (G) juga lebih ringan dari globe.",
      en: "On phones, switch off heavier layers (airports, ports, SIPRI) via the chips at the bottom. Satellites and aircraft are drawn on a separate canvas to stay light. 2D mode (G) is also lighter than the globe.",
    },
  },
  {
    kunci: ["kesegaran", "freshness", "how fresh", "diperbarui kapan", "kapan diperbarui", "last updated", "update terakhir", "data basi", "stale"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Kesegaran data. Di sana ada cap waktu snapshot kapal AIS (tiap 2 jam), katalog satelit (harian), SIPRI (bulanan), dan lapisan statis, lengkap dengan umurnya. Titik hijau berarti sesuai jadwal, kuning mulai terlambat, merah berarti workflow pembaruannya perlu dicek. Tabelnya bisa diunduh sebagai CSV.",
      en: "Open the data panel (key D), Data freshness section. It lists the timestamps of the AIS ship snapshot (every 2 h), satellite catalogue (daily), SIPRI (monthly) and the static layers, with their age. Green means on schedule, amber is running late, red means the update workflow needs a look. The table can be downloaded as CSV.",
    },
  },
  {
    kunci: ["apa yang berubah", "yang berubah", "perubahan data", "what changed", "what has changed", "data changed", "bertambah berapa", "sejak dibangun", "since build", "versi bawaan", "bundled"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Apa yang berubah. Di sana snapshot kapal AIS, katalog satelit, dan SIPRI yang live di cabang data dibandingkan dengan salinan yang terpasang saat situs dibangun: angka bawaan, angka live, selisihnya, dan tanggal kedua versi. Hijau berarti semua masih sama, kuning berarti ada yang bertambah atau berkurang. Tabelnya bisa diunduh sebagai CSV.",
      en: "Open the data panel (key D), What changed section. It compares the live AIS ship snapshot, satellite catalogue and SIPRI data on the data branch with the copy bundled when the site was built: bundled count, live count, the difference and both dates. Green means everything still matches, amber means something was added or removed. The table can be downloaded as CSV.",
    },
  },
  {
    kunci: ["kutip", "mengutip", "kutipan", "sitasi", "cite", "citation", "citing", "bibtex", "daftar pustaka", "bibliography"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Cara mengutip. Di sana ada kutipan Eye of Garuda dan semua sumber data aslinya (CelesTrak, GCAT, SIPRI, TeleGeography, OpenSanctions, dan lainnya) dalam gaya APA atau BibTeX, siap disalin, plus tombol unduh .bib. Di GitHub, tombol Cite this repository membaca berkas CITATION.cff.",
      en: "Open the data panel (key D), How to cite section. It has a citation for Eye of Garuda and every original data source (CelesTrak, GCAT, SIPRI, TeleGeography, OpenSanctions and more) in APA or BibTeX, ready to copy, plus a .bib download. On GitHub, the Cite this repository button reads CITATION.cff.",
    },
  },
  {
    kunci: ["tips", "tip", "tip harian", "tip of the day", "trik", "trick", "tricks", "fitur tersembunyi", "hidden feature"],
    jawab: {
      id: "Tekan I untuk tip harian: satu fitur yang mudah terlewat, berganti setiap hari (tanggal WIB). Panah di kartunya menggilir ke tip lain, dan tombol Coba sekarang langsung membuka fiturnya. Semua tip juga ada di panel bantuan (?).",
      en: "Press I for the tip of the day: one easy-to-miss feature, changing daily (Jakarta date). The arrows on the card cycle through the other tips, and Try it opens the feature straight away. Every tip is also listed in the help panel (?).",
    },
  },
  {
    kunci: ["bandingkan", "bandingkan dengan", "perbandingan", "compare", "compare to", "compare with", "comparison", "vs", "versus", "dibanding", "lebih besar dari"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Bandingkan dua negara. Pilih dua negara dari tabel kawasan, lalu tabelnya menampilkan belanja militer (USD miliar), belanja per PDB, personel aktif, dan belanja per personel berdampingan, dengan rasio negara kedua dibanding negara pertama. Tombol tukar membalik urutannya, dan hasilnya bisa diunduh sebagai CSV.",
      en: "Open the data panel (key D), Compare two countries section. Pick two countries from the regional table and it shows military spending (USD billion), spending per GDP, active personnel and spending per personnel side by side, with the ratio of the second country to the first. The swap button flips the order, and the result can be downloaded as CSV.",
    },
  },
  {
    kunci: ["dua periode", "bandingkan dua periode", "periode impor senjata", "two periods", "compare two periods", "sebelum dan sesudah", "before and after", "imports before", "paruh", "naik atau turun", "impor senjata naik", "impor senjata turun", "rose or fell", "which suppliers", "up or down", "sejak 2013", "since 2013", "tren impor", "import trend", "bagi di tahun", "split at"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Bandingkan dua periode impor senjata. Deret SIPRI 2000–2025 dibagi di satu tahun pemisah (bawaannya 2013), lalu total TIV dan nilai tiap pemasok di periode A dan B tampil berdampingan, dengan pangsa, selisih bertanda, dan persen perubahan; hijau berarti naik, kuning berarti turun. Ganti tahun pemisahnya untuk membandingkan rentang lain, dan tabelnya bisa diunduh sebagai CSV.",
      en: "Open the data panel (key D), Compare two arms-import periods section. The SIPRI 2000–2025 series is split at one year (2013 by default), then total TIV and each supplier's value in period A and B appear side by side with share, signed change and percent change; green means up, amber means down. Change the split year to compare other ranges, and the table can be downloaded as CSV.",
    },
  },
  {
    kunci: ["kamus data", "data dictionary", "dictionary", "jenis kolom", "arti kolom", "kolom apa saja", "column type", "column types", "what columns", "which columns", "keyakinan", "personel_ribu"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Kamus data. Pilih tabel anggaran Indonesia, belanja kawasan, atau alutsista, lalu setiap kolomnya dijelaskan: jenis (angka, tanggal, kategori, teks), berapa baris terisi, nilai unik, rentang, dan contoh isinya. Seluruh kamus bisa diunduh sebagai Markdown atau CSV.",
      en: "Open the data panel (key D), Data dictionary section. Pick the Indonesia budget, regional spending or equipment table and every column is explained: type (number, date, category, text), how many rows are filled, unique values, range and sample values. The whole dictionary can be downloaded as Markdown or CSV.",
    },
  },
  {
    kunci: ["klasemen", "leaderboard", "peringkat", "ranking", "rank the", "urutkan", "terbanyak", "paling banyak", "the most", "top 10", "top ten", "provinsi mana", "which province", "negara mana paling", "which country has"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Klasemen lapisan. Pilih pengelompoknya: markas TNI per provinsi atau matra, pangkalan asing per negara operator, bandara atau pelabuhan per negara, dan kapal selam per negara (jumlah kapal). Kelompok diurutkan dengan peringkat kompetisi (nilai sama berbagi posisi), pangsanya terhadap total lapisan ikut tampil, dan tabelnya bisa diunduh sebagai CSV. Yang dihitung adalah titik yang ada di peta, bukan angka resmi.",
      en: "Open the data panel (key D), Layer leaderboard section. Pick the grouping: TNI bases by province or branch, foreign bases by operating country, airports or ports by country, and submarines by country (hull count). Groups are sorted with competition ranking (equal values share a position), each group's share of the layer total is shown, and the table can be downloaded as CSV. It counts the points on the map, not official figures.",
    },
  },
  {
    kunci: ["penyaring", "saring", "menyaring", "filter", "tampilkan hanya", "hanya yang", "show only", "only the", "only show"],
    jawab: {
      id: "Buka panel data (tombol D), bagian Penyaring lapisan. Pilih lapisannya (markas TNI, pangkalan asing, bandara, pelabuhan, kapal selam) lalu tambahkan syarat per properti: rentang untuk angka, tombol pilihan untuk kategori, potongan kata untuk teks. Semua syarat berlaku sekaligus, jumlah titik yang lolos selalu disebut, dan hasilnya bisa diunduh sebagai CSV. Yang disaring adalah titik di berkas lapisan, bukan angka resmi.",
      en: "Open the data panel (key D), Layer filter section. Pick the layer (TNI bases, foreign bases, airports, ports, submarines) and add a condition per property: a range for numbers, toggle buttons for categories, part of a word for text. All conditions apply together, the number of passing points is always stated, and the result can be downloaded as CSV. It filters the points in the layer file, not official figures.",
    },
  },
];

/**
 * Kata kunci pendek ("leo", "geo", "ais", "jet") harus berdiri sebagai kata utuh: dulu dicari sebagai potongan
 * teks, sehingga "Leonardo" membuka FAQ satelit dan "geopolitik" membuka FAQ ZEE. Kata kunci yang lebih
 * panjang tetap boleh jadi bagian kata supaya "satelitnya" atau "pangkalannya" masih dikenali.
 */
function adaKunci(teks: string, kunci: string): boolean {
  if (kunci.length > 4) return teks.includes(kunci);
  let dari = 0;
  while (dari <= teks.length - kunci.length) {
    const i = teks.indexOf(kunci, dari);
    if (i < 0) return false;
    const sebelum = i === 0 ? "" : teks[i - 1];
    const sesudah = teks[i + kunci.length] ?? "";
    if (!/[a-z0-9]/.test(sebelum) && !/[a-z0-9]/.test(sesudah)) return true;
    dari = i + 1;
  }
  return false;
}

export function jawabFaq(q: string, lang: Lang): { teks: string; terbang?: string; lapisan?: string } | null {
  const s = q.toLowerCase();
  let terbaik: Faq | null = null;
  let nilai = 0;
  for (const f of FAQ) {
    // kata kunci panjang lebih spesifik: "submarine" menang atas "about"
    const n = f.kunci.filter((k) => adaKunci(s, k)).reduce((a, k) => a + k.length, 0);
    if (n > nilai) {
      nilai = n;
      terbaik = f;
    }
  }
  if (!terbaik) return null;
  return { teks: terbaik.jawab[lang], terbang: terbaik.terbang, lapisan: terbaik.lapisan };
}
