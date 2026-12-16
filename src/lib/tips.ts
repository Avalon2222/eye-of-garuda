/**
 * Tip harian: satu kalimat pendek tentang fitur yang mudah terlewat. Tip berganti setiap hari menurut
 * tanggal WIB dan urutannya bergilir (bukan acak), jadi tip tidak melompat saat halaman dimuat ulang dan
 * semua tip pasti muncul dalam TIPS.length hari berturut-turut.
 */

import type { Lang } from "./i18n";
import { LAPISAN, type LayerId } from "./layers";

/** Yang dijalankan tombol "Coba sekarang": buka panel, nyalakan lapisan, atau perintah konsol. */
export type AksiTip =
  | { panel: "cari" | "data" }
  | { lapisan: LayerId }
  | { perintah: "tour" | "skenario" | "jadwal" | "obrolan" | "reset" | "citra" | "datar" | "bahasa" };

export interface Tip {
  kunci: string;
  teks: { id: string; en: string };
  /** tombol keyboard yang dibahas tip ini, ditampilkan sebagai kbd */
  tombol?: string;
  aksi?: AksiTip;
}

export const TIPS: Tip[] = [
  {
    kunci: "cari",
    tombol: "Ctrl K",
    aksi: { panel: "cari" },
    teks: {
      id: "Tekan Ctrl K atau / untuk mencari markas, pulau, kabel, kapal, atau satelit, lalu terbang langsung ke sana.",
      en: "Press Ctrl K or / to search bases, islands, cables, ships or satellites, then fly straight there.",
    },
  },
  {
    kunci: "briefing",
    tombol: "T",
    aksi: { perintah: "tour" },
    teks: {
      id: "Tekan T untuk briefing sinematik: kamera terbang ke titik-titik penting dengan keterangan singkat.",
      en: "Press T for a cinematic briefing: the camera flies to key spots with short captions.",
    },
  },
  {
    kunci: "war-room",
    tombol: "W",
    aksi: { perintah: "skenario" },
    teks: {
      id: "Tekan W untuk War Room: tiga simulasi fiktif yang hasilnya bisa diekspor sebagai .md, .png, atau video.",
      en: "Press W for the War Room: three fictional simulations you can export as .md, .png or video.",
    },
  },
  {
    kunci: "jadwal",
    tombol: "O",
    aksi: { perintah: "jadwal" },
    teks: {
      id: "Tekan O untuk jadwal lintasan satelit di atas Indonesia, lengkap dengan satelit yang sedang lewat.",
      en: "Press O for the satellite pass schedule over Indonesia, including what is overhead right now.",
    },
  },
  {
    kunci: "citra",
    tombol: "S",
    aksi: { perintah: "citra" },
    teks: {
      id: "Tekan S untuk berganti antara peta gelap dan citra satelit.",
      en: "Press S to switch between the dark map and satellite imagery.",
    },
  },
  {
    kunci: "datar",
    tombol: "G",
    aksi: { perintah: "datar" },
    teks: {
      id: "Tekan G untuk beralih dari globe 3D ke peta datar 2D, lalu tekan lagi untuk kembali.",
      en: "Press G to switch from the 3D globe to a flat 2D map, and again to switch back.",
    },
  },
  {
    kunci: "data",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Tekan D untuk panel anggaran dan alutsista, termasuk kesegaran setiap sumber data.",
      en: "Press D for the budget and equipment panel, including how fresh each data source is.",
    },
  },
  {
    kunci: "berubah",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Panel data (D), bagian Apa yang berubah, menunjukkan berapa kapal dan satelit yang bertambah sejak situs dibangun.",
      en: "The data panel (D), What changed section, shows how many ships and satellites were added since the site was built.",
    },
  },
  {
    kunci: "kutip",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Mau mengutip peta ini? Panel data (D) punya kutipan APA/BibTeX untuk aplikasi dan semua sumber datanya, plus unduhan .bib.",
      en: "Citing this map? The data panel (D) has APA/BibTeX citations for the app and every data source, plus a .bib download.",
    },
  },
  {
    kunci: "asisten",
    tombol: "C",
    aksi: { perintah: "obrolan" },
    teks: {
      id: "Tekan C untuk bertanya ke Garuda AI, misalnya \"apa itu ALKI?\" atau \"di mana pangkalan asing terdekat?\".",
      en: "Press C to ask Garuda AI, for example \"what is ALKI?\" or \"where is the nearest foreign base?\".",
    },
  },
  {
    kunci: "lapisan",
    tombol: "1",
    teks: {
      id: "Tombol angka 1 sampai 0 menyalakan dan mematikan lapisan. Daftar lengkap tombolnya ada di bantuan.",
      en: "Number keys 1 to 0 toggle layers. The full key list lives in the help panel.",
    },
  },
  {
    kunci: "kapal",
    tombol: "6",
    aksi: { lapisan: "kapal" },
    teks: {
      id: "Di lapisan kapal, kapal bercincin LIVE datang dari stream AIS langsung, sisanya dari snapshot berkala.",
      en: "On the ships layer, ships with a LIVE ring come from the live AIS stream, the rest from a periodic snapshot.",
    },
  },
  {
    kunci: "satelit",
    tombol: "8",
    aksi: { lapisan: "satelit" },
    teks: {
      id: "Klik satelit untuk melihat kelas orbit, kecepatan, periode, dan garis orbit penuhnya.",
      en: "Click a satellite to see its orbit class, speed, period and full orbit line.",
    },
  },
  {
    kunci: "natuna",
    tombol: "9",
    aksi: { lapisan: "zee" },
    teks: {
      id: "Nyalakan lapisan ZEE untuk melihat tumpang tindih klaim di Laut Natuna Utara.",
      en: "Turn on the EEZ layer to see the overlapping claims in the North Natuna Sea.",
    },
  },
  {
    kunci: "tautan",
    teks: {
      id: "Alamat halaman menyimpan posisi kamera, lapisan aktif, dan objek terpilih, jadi tautannya bisa langsung dibagikan.",
      en: "The page address keeps the camera, active layers and selected object, so you can share the link as is.",
    },
  },
  {
    kunci: "reset",
    tombol: "R",
    aksi: { perintah: "reset" },
    teks: {
      id: "Tersesat di belahan dunia lain? Tekan R untuk kembali ke tampilan Indonesia.",
      en: "Lost somewhere else on the globe? Press R to fly back to Indonesia.",
    },
  },
  {
    kunci: "bahasa",
    tombol: "L",
    aksi: { perintah: "bahasa" },
    teks: {
      id: "Tekan L untuk berganti bahasa. Pilihannya diingat di browser ini.",
      en: "Press L to switch language. Your choice is remembered in this browser.",
    },
  },
  {
    kunci: "glosarium",
    tombol: "?",
    teks: {
      id: "Bingung dengan istilah seperti ALKI atau TLE? Buka bantuan dengan ? lalu cari di glosarium.",
      en: "Puzzled by terms like ALKI or TLE? Open help with ? and search the glossary.",
    },
  },
  {
    kunci: "banding",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Panel data (D) bisa membandingkan dua negara berdampingan: belanja militer, % PDB, personel, dan rasionya.",
      en: "The data panel (D) can compare two countries side by side: military spending, % of GDP, personnel and the ratio.",
    },
  },
  {
    kunci: "periode",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Panel data (D) bisa membagi impor senjata SIPRI 2000–2025 jadi dua periode dan menunjukkan pemasok mana yang naik atau turun.",
      en: "The data panel (D) can split SIPRI arms imports 2000–2025 into two periods and show which suppliers rose or fell.",
    },
  },
  {
    kunci: "kamus",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Bingung arti kolom keyakinan atau personel_ribu? Kamus data di panel data (D) menjelaskan jenis, rentang, dan contoh tiap kolom.",
      en: "Unsure what the keyakinan or personel_ribu column means? The Data dictionary in the data panel (D) explains each column with examples.",
    },
  },
  {
    kunci: "klasemen",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Provinsi mana yang paling banyak markas TNI-nya? Klasemen lapisan di panel data (D) mengurutkannya, lengkap dengan pangsa.",
      en: "Which province has the most TNI bases? The Layer leaderboard in the data panel (D) ranks them, share included.",
    },
  },
  {
    kunci: "penyaring",
    tombol: "D",
    aksi: { panel: "data" },
    teks: {
      id: "Hanya mau lihat Lanud di Jawa Timur? Penyaring lapisan di panel data (D) menyaring titik per properti, hasilnya bisa diunduh sebagai CSV.",
      en: "Only want the air bases in East Java? The Layer filter in the data panel (D) filters points by property, with a CSV download.",
    },
  },
];

const MS_HARI = 86_400_000;
const GESER_WIB = 7 * 3_600_000;

/** Nomor hari sejak 1 Januari 1970 menurut WIB (UTC+7, tanpa musim panas). */
export function hariWib(waktu: Date | number = Date.now()): number {
  const t = typeof waktu === "number" ? waktu : waktu.getTime();
  return Math.floor((t + GESER_WIB) / MS_HARI);
}

/** Indeks yang selalu jatuh di dalam daftar, termasuk untuk angka negatif. Daftar kosong -> -1. */
export function indeksBergilir(n: number, jumlah: number): number {
  if (jumlah <= 0 || !Number.isFinite(n)) return -1;
  return ((Math.trunc(n) % jumlah) + jumlah) % jumlah;
}

/** Indeks tip hari ini (atau hari dari `waktu`). */
export function indeksTipHariIni(waktu: Date | number = Date.now(), daftar: readonly Tip[] = TIPS): number {
  return indeksBergilir(hariWib(waktu), daftar.length);
}

/** Tip untuk hari ini, atau null kalau daftar kosong. */
export function tipHariIni(waktu: Date | number = Date.now(), daftar: readonly Tip[] = TIPS): Tip | null {
  const i = indeksTipHariIni(waktu, daftar);
  return i < 0 ? null : daftar[i];
}

/** Indeks tip berikutnya/sebelumnya, berputar di ujung daftar. */
export function geserTip(indeks: number, langkah: number, jumlah: number = TIPS.length): number {
  return indeksBergilir(indeks + langkah, jumlah);
}

/** Teks tip dalam bahasa aktif. */
export function teksTip(tip: Tip, lang: Lang): string {
  return tip.teks[lang];
}

/** Lapisan yang dinyalakan oleh aksi tip, kalau aksinya berupa lapisan yang memang ada. */
export function lapisanAksi(aksi: AksiTip | undefined): LayerId | null {
  if (!aksi || !("lapisan" in aksi)) return null;
  return LAPISAN.some((l) => l.id === aksi.lapisan) ? aksi.lapisan : null;
}
