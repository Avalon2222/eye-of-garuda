# Changelog

Semua perubahan penting di Eye of Garuda dicatat di sini. Formatnya mengikuti
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versinya [Semantic Versioning](https://semver.org/).
Tiap versi baru di `package.json` otomatis jadi tag + GitHub Release lewat workflow `rilis.yml`.

## [Belum dirilis]

### Ditambah
- **Penyaring lapisan di panel data.** Bagian baru di panel data (`D`) menyaring titik satu lapisan (markas TNI,
  pangkalan asing, bandara, pelabuhan, kapal selam) menurut syarat per properti: jenis propertinya ditebak dari isinya,
  angka disaring dengan rentang, kategori dengan tombol pilihan, teks dengan potongan kata. Semua syarat berlaku
  sekaligus, jumlah titik yang lolos selalu disebut (juga kalau nol), 50 titik pertama tampil sebagai tabel, dan hasil
  lengkapnya bisa diunduh sebagai CSV. Garuda AI bisa menjawab "tampilkan hanya markas AL di Jawa Timur", glosarium
  punya istilah Penyaring, dan ada tip harian baru.
- **Klasemen lapisan di panel data.** Bagian baru di panel data (`D`) mengurutkan titik satu lapisan menurut satu
  pengelompok: markas TNI per provinsi atau matra, pangkalan asing per negara operator, bandara dan pelabuhan per
  negara, serta kapal selam per negara (jumlah kapal). Peringkatnya memakai aturan kompetisi (nilai sama berbagi
  posisi), pangsa tiap kelompok terhadap total lapisan digambar sebagai batang kecil, kelompok di luar N teratas
  dilipat jadi satu baris, dan tabelnya bisa diunduh sebagai CSV. Garuda AI bisa menjawab "provinsi mana yang paling
  banyak markasnya?", glosarium punya istilah Klasemen, dan ada tip harian baru.
- **Bandingkan dua periode impor senjata di panel data.** Deret SIPRI 2000–2025 dibagi di satu tahun pemisah
  (bawaannya 2013, bisa diganti), lalu total TIV dan nilai tiap pemasok di periode A dan B tampil berdampingan dengan
  pangsa, selisih bertanda, dan persen perubahan; pemasok di luar delapan teratas dilipat jadi satu baris. Tabelnya
  bisa diunduh sebagai CSV, Garuda AI bisa menjawab "impor senjata naik atau turun sejak 2013?", glosarium punya
  istilah Pangsa, dan ada tip harian baru.
- **Kamus data di panel data.** Bagian baru di panel data (`D`) menjelaskan setiap kolom tabel anggaran Indonesia,
  belanja kawasan, dan alutsista: jenis (angka, tanggal, boolean, kategori, teks), baris terisi, nilai unik, rentang,
  dan contoh isinya, dibuat langsung dari data yang ditampilkan. Kolom yang punya baris kosong ditandai kuning, seluruh
  kamus bisa diunduh sebagai Markdown atau CSV, Garuda AI bisa menjawab "kamus data" atau "arti kolom keyakinan",
  glosarium punya istilah Kamus data, dan ada tip harian baru.
- **Bandingkan dua negara di panel data.** Dua kotak pilihan di bawah tabel kawasan menampilkan belanja militer
  (USD miliar), belanja per PDB, personel aktif, dan belanja per personel dua negara berdampingan, dengan rasio negara
  kedua dibanding negara pertama dan pemenang tiap baris ditandai. Urutannya bisa ditukar, hasilnya bisa diunduh
  sebagai CSV, Garuda AI bisa menjawab "bandingkan Indonesia dengan Singapura", glosarium punya istilah Rasio, dan
  ada tip harian baru.
- **Apa yang berubah di panel data.** Snapshot kapal AIS, katalog satelit, dan SIPRI yang live di cabang `data`
  dibandingkan dengan salinan yang terpasang saat situs dibangun: angka bawaan, angka live, selisih bertanda, dan
  tanggal kedua versi, hijau kalau semua masih sama dan kuning kalau ada yang bertambah atau berkurang. Tabelnya bisa
  diunduh sebagai CSV, Garuda AI bisa menjawab "apa yang berubah?", glosarium punya istilah Delta, dan ada tip harian baru.
- **Cara mengutip.** Panel data (`D`) punya bagian baru berisi kutipan Eye of Garuda dan 14 sumber data aslinya
  (CelesTrak, GCAT, SIPRI, TeleGeography, OpenSanctions, Marine Regions, dan lainnya) dalam gaya APA atau BibTeX,
  dua bahasa, siap disalin, plus tombol unduh `.bib`. `CITATION.cff` membuat GitHub menampilkan tombol
  *Cite this repository*, dan test memastikan isinya selalu sama dengan `src/lib/sitasi.ts`. Garuda AI bisa
  menjawab "gimana cara mengutip?", glosarium punya istilah BibTeX dan CFF, dan ada tip harian baru.
- **Tip harian.** Tombol `I` membuka kartu kecil berisi satu fitur yang mudah terlewat (17 tip dua bahasa),
  berganti setiap hari menurut tanggal WIB tanpa angka acak. Panah menggilir ke tip lain, dan *Coba sekarang*
  langsung membuka fiturnya: pencarian, briefing, War Room, jadwal satelit, panel data, atau lapisan yang dibahas.
  Kartu yang sama ada di atas panel bantuan bersama daftar semua tip, dan Garuda AI bisa menjawab "ada tips?".
- **Kesegaran data di panel data.** Cap waktu snapshot kapal AIS, katalog satelit, SIPRI, dan lapisan statis
  dibandingkan dengan jadwal pembaruannya (hijau sesuai jadwal, kuning mulai terlambat, merah perlu dicek), jadi
  workflow yang macet langsung kelihatan. Tabelnya bisa diunduh sebagai CSV, dan Garuda AI bisa menjawab
  "kapan datanya diperbarui?".
- **Pemilih bahasa setelah layar boot.** Kunjungan pertama menampilkan kartu kecil English / Bahasa Indonesia yang
  tidak menutup peta, menutup sendiri kalau didiamkan, dan pilihannya diingat di browser.

### Diubah
- Bahasa bawaan sekarang English. Tautan bersama menulis `lang=id` hanya untuk tampilan berbahasa Indonesia.

### Diperbaiki
- **Lapisan kapal hidup lagi.** aisstream.io tutup permanen 31 Desember 2026 dan datanya sudah kosong sejak 19 Desember.
  Kapal kini diambil browser langsung dari Open Waters AIS (tanpa kunci) tiap 2 menit, sekitar Singapura/Batam dan
  Surabaya. Snapshot 30 menit, `/api/kapal`, dan workflow "Snapshot AIS" dihapus, begitu juga baris kapal di
  Kesegaran data dan Apa yang berubah.
- **Satelit di balik bumi ikut tergambar.** Sejak MapLibre 6.20, kanvas jatuh ke proyeksi datar sehingga satelit dari
  seluruh dunia menumpuk di layar di semua zoom. Matriks globe kini diambil lewat custom layer (API publik MapLibre),
  dan ada test browser yang gagal kalau satelit di balik bumi tergambar lagi.
- **Jumlah satelit, pesawat, dan kapal di panel lapisan dan ticker** tampil lagi; sebelumnya selalu kosong atau 0.
- **Angka ikut bahasa.** Di versi Indonesia, jarak skenario tampil "1.112 km · ±30,1 jam" (dulu "1,112 km",
  yang terbaca 1,1 km), dan hal yang sama berlaku untuk jumlah entitas di HUD, jumlah objek per lapisan,
  total TIV di legenda SIPRI, serta ketinggian satelit di jadwal lintasan. Durasi lintasan kini memakai "menit"
  di versi Indonesia. Test baru memastikan tidak ada lagi `toLocaleString("en-US")` di komponen.

## [1.1.0] - 2026-11-12

### Ditambah
- **Kodim dan Yonif di lapisan markas TNI.** 356 Kodim, 105 Yonif, dan 255 Yonif TP baru muncul mulai zoom 6
  (Kodim titik, Yonif cincin), jadi tampilan jauh tetap bersih. Papua Pegunungan yang tadinya kosong sekarang ada
  9 satuan. Lokasi dicocokkan ke OpenStreetMap kalau ketemu, selebihnya ibu kota kabupaten (Wikidata) atau titik kota
  markas, dan presisinya ditulis di panel detail.
- Garuda AI ngerti "Kodim" dan "Yonif" (mis. "Kodim terdekat dari Wamena").
- `scripts/ambil_satuan_ad.py` untuk membangun ulang datanya, bisa offline dari snapshot di `data/sumber/`.

## [1.0.0] - 2026-11-12

Rilis stabil pertama. Konsolnya sudah dites di HP (360, 390, 412 px) dan desktop (1440 px), punya tes otomatis di CI,
dan data live-nya jalan sendiri.

### Ditambah
- **Garuda AI yang jawab dari data.** Jarak, jumlah, dan objek terdekat dihitung server dari GeoJSON peta, baru
  dirangkum model (Groq tier gratis, tiga model cadangan). Kalau model meleset atau sibuk, hitungan mentahnya tetap
  dikirim.
- **Klik objek yang numpuk** memunculkan daftar pilihan, pencarian mengurutkan nama persis dulu.
- **Gambar preview share** (Open Graph / Twitter) dan font yang di-host sendiri lewat `next/font`.
- **SEO dasar:** `robots.txt`, `sitemap.xml`, dan `h1` yang ikut di HTML server.
- **Vercel Web Analytics** (tanpa cookie) untuk lihat berapa yang mampir.
- Tes unit (Vitest) dan smoke test browser (Playwright, 390 + 1440 px), jalan di CI tiap pull request.
- Header keamanan (CSP, X-Frame-Options, Referrer-Policy) dan rate limit 30 permintaan / 10 menit untuk asisten.
- Pemeriksa link sumber bulanan (`cek-tautan.yml`) dan 17 insiden baru 2019–2026 (total 36).
- Workflow rilis otomatis dan changelog ini.

### Diubah
- **Tampilan HP dirombak:** header Search + War Room + menu ⋮, area sentuh minimal 44 px, panel jadi lembar layar penuh,
  War Room dan tampilan awal pas di layar kecil.
- **Snapshot AIS beneran tiap 30 menit.** Cron GitHub sering telat 4–8 jam, jadi sekarang satu job menyimak terus
  ~5,5 jam lalu memanggil dirinya lagi.
- Label konsol konsisten English di dua bahasa (Search, War Room, Briefing, dll.), sisanya ikut bahasa aktif.
- Lokasi markas TNI dicocokkan ulang (137 dari 198 sudah presisi), pangkalan asing Wikidata disaring (50 dibuang).
- `zee.geojson` dikecilkan jadi 134 KB.
- Worker MapLibre (~520 KB) cuma diunduh sekali per kunjungan, sebelumnya 2–3 kali.
- Halaman boleh di-pinch-zoom (aksesibilitas); peta tetap pakai gesture-nya sendiri.
- Dependabot: versi mayor di-skip, update minor/patch digabung jadi satu PR per bulan.

### Diperbaiki
- Tombol header kepotong di HP, shortcut lapisan yang gak jalan di keyboard non-US, epoch TLE yang susah dibaca.
- Asisten yang nyangkut di mode FAQ karena model Groq lama sudah gak tersedia di tier gratis.

## Sebelum 1.0.0

Belum ada tag; ini ringkasan dari riwayat commit.

- **7 Nov 2026:** War Room 3 skenario (Natuna, kabel putus, nuklir) + export Markdown/PNG/WebM, jadwal lintasan
  satelit, AIS live lewat `/api/kapal`, level of detail per zoom, lapisan kapal selam, SIPRI dari API resmi.
- **6 Nov 2026:** performa kanvas untuk pesawat dan satelit, data markas/bandara/pelabuhan lengkap, skenario Natuna
  pertama, dan asisten obrolan.
- **5 Nov 2026:** versi pertama: globe MapLibre, markas TNI, pangkalan asing, ALKI, kabel, ZEE, radius tempur, impor
  senjata, lini masa insiden, katalog satelit, dan snapshot AIS.

[1.1.0]: https://github.com/Avalon2222/eye-of-garuda/releases/tag/v1.1.0
[1.0.0]: https://github.com/Avalon2222/eye-of-garuda/releases/tag/v1.0.0
