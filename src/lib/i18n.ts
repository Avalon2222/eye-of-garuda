/**
 * Kamus antarmuka dua bahasa (EN/ID). Bawaannya English; pilihan pengunjung disimpan di localStorage,
 * dan bahasa selain bawaan ikut ditulis di URL (lang=id).
 *
 * Glosarium (supaya mode Indonesia gak campur aduk):
 * - Label konsol = English di kedua bahasa. Termasuk: nama fitur (Search, Briefing, War Room, Garuda AI,
 *   Data & budget, Help, Fullscreen), judul panel, label kecil huruf kapital (LAYERS, OBJECTS, TIMELINE,
 *   AIRCRAFT SCOPE, kelompok lapisan), status (LIVE, ONLINE, REC), mode (MAP/SAT, 3D/2D), dan judul
 *   skenario War Room. Kunci seperti ini ditulis lewat `konsol("...")`.
 * - Selain itu ikut bahasa aktif: tombol aksi, tooltip, isi penjelasan, nama lapisan, baris detail,
 *   narasi fase skenario, toast, dan catatan sumber.
 * - Semua teks yang tampil di layar lewat kamus ini (atau objek {id, en} di data skenario/lapisan),
 *   bukan `lang === "id" ? ... : ...` di komponen.
 */

/** Label konsol: teksnya sama di mode ID dan EN. */
function konsol(teks: string): { id: string; en: string } {
  return { id: teks, en: teks };
}

export type Lang = "id" | "en";

/** Bahasa yang dipakai sebelum pengunjung memilih sendiri. */
export const BAHASA_BAWAAN: Lang = "en";

type Kamus = Record<string, { id: string; en: string }>;

const KAMUS = {
  // umum
  app_name: { id: "Eye of Garuda", en: "Eye of Garuda" },
  tagline: { id: "Nusantara tidak pernah tidur. Begitu juga sang mata.", en: "The archipelago never sleeps. Neither does the eye." },
  loading: { id: "Memuat", en: "Loading" },
  close: { id: "Tutup", en: "Close" },
  source: { id: "Sumber", en: "Source" },
  open_source: { id: "Buka sumber", en: "Open source" },
  layers: konsol("Layers"),
  entities: konsol("Objects"),
  status: { id: "Status", en: "Status" },
  online: { id: "ONLINE", en: "ONLINE" },
  offline: { id: "OFFLINE", en: "OFFLINE" },
  live: { id: "LIVE", en: "LIVE" },
  static: { id: "STATIC", en: "STATIC" },
  search: konsol("Search"),
  search_hint: { id: "Ketik nama markas, pulau, pangkalan, kabel...", en: "Type a base, island, cable name..." },
  no_result: { id: "Tidak ada hasil", en: "No results" },
  help: konsol("Help"),
  shortcuts: konsol("Keyboard shortcuts"),
  fullscreen: konsol("Fullscreen"),
  reset_view: { id: "Reset ke Indonesia", en: "Reset to Indonesia" },
  tour: konsol("Briefing"),
  scenario: konsol("War Room"),
  scenario_fictional: konsol("FICTIONAL SIMULATION"),
  scenario_pick: konsol("Pick a scenario"),
  scenario_pick_sub: { id: "Semua skenario fiktif dan edukatif. Lapisan lain disembunyikan sementara, lalu dipulihkan saat selesai.", en: "All scenarios are fictional and educational. Other layers are hidden for the duration, then restored." },
  scenario_phases: { id: "fase", en: "phases" },
  scenario_start: { id: "Mulai", en: "Start" },
  scenario_finish: { id: "Selesai", en: "Finish" },
  scenario_autoclose: { id: "Menutup otomatis dalam {n} dtk", en: "Closes automatically in {n} s" },
  scenario_minimize: { id: "Kecilkan panel", en: "Minimize panel" },
  scenario_expand: { id: "Buka panel", en: "Expand panel" },
  scenario_interrupted: { id: "Simulasi dihentikan, lapisan dipulihkan", en: "Simulation stopped, layers restored" },
  export: konsol("Export"),
  export_md: { id: "Ringkasan (.md)", en: "Summary (.md)" },
  export_png: { id: "Snapshot (.png)", en: "Snapshot (.png)" },
  export_rec: { id: "Rekam video", en: "Record video" },
  export_rec_stop: { id: "Stop & simpan", en: "Stop & save" },
  export_recording: konsol("REC"),
  export_png_failed: { id: "Gagal bikin PNG", en: "Could not create the PNG" },
  export_rec_unsupported: { id: "Browser ini belum bisa merekam layar", en: "This browser cannot record the screen" },
  scenario_prev: { id: "Fase sebelumnya", en: "Previous phase" },
  scenario_next: { id: "Fase berikutnya", en: "Next phase" },
  scenario_stop: { id: "Hentikan simulasi", en: "Stop simulation" },
  scenario_replay: { id: "Ulangi", en: "Replay" },
  scenario_phase: { id: "Fase", en: "Phase" },
  conclusions: konsol("Conclusions"),
  recommendations: konsol("Recommendations"),
  scenario_disclaimer: {
    id: "Skenario ini fiktif dan edukatif. Posisi pangkalan dari data publik; pergerakan, waktu, dan hasil hanya ilustrasi, bukan prediksi atau data operasional.",
    en: "This scenario is fictional and educational. Base positions come from public data; movements, timings and outcomes are illustrative, not predictions or operational data.",
  },
  help_w: { id: "Mulai / hentikan simulasi skenario", en: "Start / stop scenario simulation" },
  help_c: { id: "Buka / tutup asisten", en: "Open / close assistant" },
  help_i: { id: "Tip harian", en: "Tip of the day" },
  chat_title: konsol("Garuda AI"),
  chat_button: { id: "Tanya Garuda AI", en: "Ask Garuda AI" },
  chat_hint: { id: "AI helper · tanya apa saja, bisa terbangkan globe", en: "AI helper · ask anything, it can fly the globe" },
  chat_mode_ai: { id: "AI mode · tanya apa saja tentang konsol ini", en: "AI mode · ask anything about this console" },
  chat_mode_faq: { id: "FAQ mode (AI sedang tidak tersedia)", en: "FAQ mode (AI currently unavailable)" },
  chat_mode_data: { id: "Data mode (AI sibuk, dihitung langsung dari data)", en: "Data mode (AI busy, computed straight from the data)" },
  chat_intro: {
    id: "Tanya soal lapisan, sumber data, cara pakai, atau minta diantar ke suatu markas, pulau, atau pangkalan. Jawaban bisa membawa globe terbang ke tempatnya.",
    en: "Ask about layers, data sources, how to use the console, or ask to be taken to a base, island or outpost. Answers can fly the globe there.",
  },
  chat_placeholder: { id: "Tulis pertanyaan...", en: "Type a question..." },
  chat_send: { id: "Kirim", en: "Send" },
  chat_caveat: {
    id: "Jawaban dibuat otomatis dari pengetahuan tentang aplikasi ini; bisa keliru. Data publik, bukan operasional.",
    en: "Answers are generated from knowledge about this app and may be wrong. Public data, not operational.",
  },
  chat_faq_miss: {
    id: "Belum ada jawaban siap untuk pertanyaan itu. Coba tanya soal satelit, pesawat, kapal, kabel, markas TNI, pangkalan asing, Natuna, skenario, SIPRI, atau pintasan keyboard.",
    en: "No prepared answer for that yet. Try asking about satellites, aircraft, ships, cables, TNI bases, foreign bases, Natuna, the scenario, SIPRI or keyboard shortcuts.",
  },
  tour_start: { id: "Mulai briefing", en: "Start briefing" },
  tour_stop: { id: "Hentikan briefing", en: "Stop briefing" },
  tour_next: { id: "Lanjut", en: "Next" },
  share: { id: "Salin link tampilan ini", en: "Copy link to this view" },
  copied: { id: "Link disalin", en: "Link copied" },
  lang_toggle: { id: "EN", en: "ID" },
  map_mode: { id: "MAP", en: "MAP" },
  sat_mode: { id: "SAT", en: "SAT" },
  globe_mode: { id: "3D", en: "3D" },
  flat_mode: { id: "2D", en: "2D" },
  data_panel: konsol("Data & budget"),
  about: konsol("About"),
  utc: { id: "ZULU", en: "ZULU" },
  wib: { id: "WIB", en: "WIB" },
  boot_1: { id: "MEMBANGUN KONEKSI AMAN", en: "ESTABLISHING SECURE CONNECTION" },
  boot_2: { id: "MEMUAT LAPISAN PERTAHANAN", en: "LOADING DEFENSE LAYERS" },
  boot_3: { id: "MENYELARASKAN JAM ZULU", en: "SYNCING ZULU CLOCK" },
  boot_4: { id: "MATA GARUDA AKTIF", en: "GARUDA EYE ONLINE" },
  boot_skip: { id: "Lewati", en: "Skip" },
  disclaimer: {
    id: "Data publik (Wikipedia, situs resmi, media, think tank). Koordinat adalah perkiraan lokasi umum, bukan data operasional.",
    en: "Public data only (Wikipedia, official sites, media, think tanks). Coordinates are approximate, not operational data.",
  },
  // kelompok lapisan
  group_darat: konsol("Land & bases"),
  group_laut: konsol("Sea"),
  group_udara: konsol("Air & space"),
  group_analisis: konsol("Analysis"),
  // detail
  detail_type: { id: "Jenis", en: "Type" },
  detail_branch: { id: "Matra", en: "Branch" },
  detail_city: { id: "Kota", en: "City" },
  detail_province: { id: "Provinsi", en: "Province" },
  detail_notes: { id: "Keterangan", en: "Notes" },
  detail_operator: { id: "Operator", en: "Operator" },
  detail_host: { id: "Negara tuan rumah", en: "Host country" },
  detail_status: { id: "Status", en: "Status" },
  detail_border: { id: "Berbatasan dengan", en: "Borders" },
  detail_route: { id: "Rute", en: "Route" },
  detail_category: { id: "Kategori", en: "Category" },
  detail_rfs: { id: "Beroperasi", en: "In service" },
  detail_length: { id: "Panjang", en: "Length" },
  detail_owner: { id: "Pemilik", en: "Owner" },
  detail_landings: { id: "Landing station", en: "Landing stations" },
  detail_country: { id: "Negara", en: "Country" },
  airport_class: { id: "Kelas", en: "Class" },
  airport_large: { id: "Bandara besar", en: "Large airport" },
  airport_medium: { id: "Bandara sedang", en: "Medium airport" },
  airport_military: { id: "Lapangan udara militer", en: "Military airfield" },
  military_use: { id: "Dipakai militer", en: "Military use" },
  data_precision: { id: "Presisi", en: "Precision" },
  detail_cables: { id: "Kabel", en: "Cables" },
  detail_coords: { id: "Koordinat", en: "Coordinates" },
  detail_fly: { id: "Terbang ke sini", en: "Fly here" },
  detail_from_jakarta: { id: "Dari Jakarta", en: "From Jakarta" },
  detail_copy_coords: { id: "Salin koordinat", en: "Copy coordinates" },
  detail_coords_copied: { id: "Koordinat disalin", en: "Coordinates copied" },
  detail_open_osm: { id: "Buka di OpenStreetMap", en: "Open in OpenStreetMap" },
  // live
  aircraft_caveat: {
    id: "Hanya pesawat militer yang memancarkan ADS-B. Banyak jet tempur terbang gelap.",
    en: "Only military aircraft broadcasting ADS-B. Many combat jets fly dark.",
  },
  ships_caveat: {
    id: "Snapshot AIS tiap ~30 menit; posisi diekstrapolasi dari haluan & kecepatan. Cakupan tipis di luar Singapura/Batam.",
    en: "AIS snapshot every ~30 min; positions extrapolated from course & speed. Thin coverage outside Singapore/Batam.",
  },
  sat_caveat: {
    id: "Posisi dihitung dari TLE (SGP4) di browser; akurasi beberapa km.",
    en: "Positions propagated from TLE (SGP4) in the browser; accuracy within a few km.",
  },
  updated_ago: { id: "diperbarui {n} menit lalu", en: "updated {n} min ago" },
  updated_now: { id: "baru diperbarui", en: "just updated" },
  no_snapshot: { id: "Belum ada snapshot", en: "No snapshot yet" },
  scope_region: { id: "Indo-Pasifik", en: "Indo-Pacific" },
  scope_world: { id: "Dunia", en: "World" },
  aircraft_scope: konsol("Aircraft scope"),
  altitude: { id: "Ketinggian", en: "Altitude" },
  speed: { id: "Kecepatan", en: "Speed" },
  heading: { id: "Haluan", en: "Heading" },
  callsign: { id: "Callsign", en: "Callsign" },
  registration: { id: "Registrasi", en: "Registration" },
  aircraft_type: { id: "Tipe", en: "Type" },
  squawk: { id: "Squawk", en: "Squawk" },
  last_seen: { id: "Terakhir terlihat", en: "Last seen" },
  mmsi: { id: "MMSI", en: "MMSI" },
  ship_type: { id: "Jenis kapal", en: "Ship type" },
  flag: { id: "Bendera", en: "Flag" },
  destination: { id: "Tujuan", en: "Destination" },
  sanctioned: { id: "TERSANKSI", en: "SANCTIONED" },
  norad: { id: "NORAD", en: "NORAD" },
  mission: { id: "Misi", en: "Mission" },
  orbit_alt: { id: "Ketinggian orbit", en: "Orbit altitude" },
  orbit_class: { id: "Kelas orbit", en: "Orbit class" },
  orbit_period: { id: "Periode orbit", en: "Orbital period" },
  inclination: { id: "Inklinasi", en: "Inclination" },
  apogee_perigee: { id: "Apogee / perigee", en: "Apogee / perigee" },
  eccentricity: { id: "Eksentrisitas", en: "Eccentricity" },
  tle_epoch: { id: "Epoch TLE", en: "TLE epoch" },
  orbit_leo: { id: "LEO · orbit rendah (< 2.000 km)", en: "LEO · low Earth orbit (< 2,000 km)" },
  orbit_meo: { id: "MEO · orbit menengah", en: "MEO · medium Earth orbit" },
  orbit_geo: { id: "GEO · geostasioner (~35.786 km)", en: "GEO · geostationary (~35,786 km)" },
  orbit_heo: { id: "HEO · orbit eliptis tinggi", en: "HEO · highly elliptical orbit" },
  sat_height_note: {
    id: "Di globe, ketinggian satelit dikompresi agar tetap terlihat: LEO rendah, MEO/GEO lebih tinggi, tetapi bukan skala sebenarnya.",
    en: "On the globe, satellite altitude is compressed so it stays in view: LEO low, MEO/GEO higher, but not to true scale.",
  },
  launched: { id: "Diluncurkan", en: "Launched" },
  // analisis
  radius_caveat: {
    id: "Radius tempur = angka publik (Wikipedia/produsen), tanpa tanker, tanpa profil misi. Hanya gambaran.",
    en: "Combat radius = public figures (Wikipedia/manufacturer), no tanker, no mission profile. Illustrative only.",
  },
  eez_caveat: {
    id: "Batas ZEE dari Marine Regions (Flanders Marine Institute). Sembilan garis putus digambar ilustratif.",
    en: "EEZ boundaries from Marine Regions (Flanders Marine Institute). Nine-dash line drawn illustratively.",
  },
  overlap: { id: "Tumpang tindih klaim di Natuna Utara", en: "Overlapping claims off North Natuna" },
  timeline: konsol("Timeline"),
  timeline_play: { id: "Putar lini masa", en: "Play timeline" },
  timeline_pause: { id: "Jeda", en: "Pause" },
  timeline_drag: { id: "Geser untuk menjelajah waktu", en: "Drag to scrub through time" },
  arms_caveat: {
    id: "Nilai TIV SIPRI (indikator volume, bukan harga), diambil langsung dari basis data SIPRI dan dibulatkan.",
    en: "SIPRI TIV values (volume indicator, not price), pulled straight from the SIPRI database and rounded.",
  },
  sipri_title: konsol("Indonesia's arms suppliers"),
  sipri_total: { id: "Total {n} juta TIV", en: "Total {n} m TIV" },
  sipri_collapse: { id: "Lipat panel", en: "Collapse panel" },
  sipri_expand: { id: "Buka panel SIPRI", en: "Open SIPRI panel" },
  sipri_peak: { id: "puncak", en: "peak" },
  sipri_fetched: { id: "Diambil", en: "Fetched" },
  year: { id: "Tahun", en: "Year" },
  // ticker
  ticker_aircraft: { id: "{n} pesawat & helikopter militer terlacak", en: "{n} military aircraft & helicopters tracked" },
  ticker_ships: { id: "{n} kapal AIS", en: "{n} AIS vessels" },
  ticker_ships_live: { id: "live", en: "live" },
  ticker_subs: { id: "{n} pangkalan kapal selam di kawasan", en: "{n} submarine home ports in the region" },
  ticker_sats: { id: "{n} satelit dipropagasi", en: "{n} satellites propagated" },
  ticker_bases: { id: "{n} markas TNI · {m} pangkalan asing di kawasan", en: "{n} TNI bases · {m} foreign bases in the region" },
  ticker_cables: { id: "{n} kabel bawah laut", en: "{n} undersea cables" },
  // help text
  help_q: { id: "Buka bantuan ini", en: "Open this help" },
  help_f: { id: "Layar penuh", en: "Fullscreen" },
  help_r: { id: "Kembali ke Indonesia", en: "Reset to Indonesia" },
  help_t: { id: "Mulai / hentikan briefing", en: "Start / stop briefing" },
  help_k: { id: "Cari entitas", en: "Search entities" },
  help_l: { id: "Ganti bahasa", en: "Switch language" },
  lang_pick_title: konsol("Language"),
  lang_pick_hint: { id: "Bisa diganti kapan saja lewat menu di atas.", en: "You can switch any time from the top menu." },
  help_s: { id: "Peta / citra satelit", en: "Map / satellite imagery" },
  help_g: { id: "Globe 3D / datar 2D", en: "3D globe / 2D flat" },
  help_d: { id: "Panel anggaran & alutsista", en: "Budget & equipment panel" },
  help_layers_note: {
    id: "Tekan tombolnya untuk nyalakan/matikan lapisan. Tombol simbol mengikuti posisi tombol di keyboard US, jadi tetap jalan di keyboard lain.",
    en: "Press the key to toggle a layer. Symbol keys follow their position on a US keyboard, so they work on other layouts too.",
  },
  help_esc: { id: "Tutup panel", en: "Close panels" },
  help_o: { id: "Jadwal lintasan satelit", en: "Satellite pass schedule" },
  help_replay_guide: { id: "Ulangi panduan antarmuka", en: "Replay the interface guide" },
  // bantuan untuk layar sentuh + menu header di HP
  help_touch: konsol("Touch controls"),
  help_touch_drag: { id: "Geser satu jari untuk memutar globe", en: "Drag with one finger to spin the globe" },
  help_touch_pinch: { id: "Cubit dua jari untuk zoom, putar dua jari untuk rotasi", en: "Pinch to zoom, twist two fingers to rotate" },
  help_touch_tilt: { id: "Geser dua jari ke atas/bawah untuk memiringkan peta", en: "Slide two fingers up/down to tilt the map" },
  help_touch_tap: { id: "Ketuk titik, garis, satelit, atau pesawat untuk detail", en: "Tap a point, line, satellite or aircraft for details" },
  help_touch_chips: { id: "Geser deretan chip di bawah untuk nyalakan/matikan lapisan", en: "Swipe the chip row at the bottom to toggle layers" },
  help_touch_menu: { id: "Tombol ⋮ di kanan atas berisi semua alat lain", en: "The ⋮ button at the top right holds every other tool" },
  help_keys_title: konsol("Keyboard shortcuts"),
  help_layers_title: konsol("Layer shortcuts"),
  glossary_title: konsol("Glossary"),
  glossary_search: { id: "Cari istilah, misalnya ALKI atau TLE", en: "Search a term, e.g. ALKI or TLE" },
  glossary_empty: { id: "Istilah tidak ditemukan. Coba kata lain.", en: "No matching term. Try another word." },
  glossary_count: { id: "{n} dari {total} istilah", en: "{n} of {total} terms" },
  glossary_download: { id: "Unduh glosarium (.md)", en: "Download glossary (.md)" },
  glossary_copy: { id: "Salin definisi", en: "Copy definition" },
  glossary_copied: { id: "Definisi disalin", en: "Definition copied" },
  glossary_show_layer: { id: "Tampilkan lapisan {nama} di peta", en: "Show the {nama} layer on the map" },
  tip_title: konsol("Tip of the day"),
  tip_count: { id: "Tip {n} dari {total}", en: "Tip {n} of {total}" },
  tip_next: { id: "Tip berikutnya", en: "Next tip" },
  tip_prev: { id: "Tip sebelumnya", en: "Previous tip" },
  tip_try: { id: "Coba sekarang", en: "Try it" },
  tip_all: { id: "Semua tip ({n})", en: "All tips ({n})" },
  detail_terms: { id: "Istilah terkait ({n})", en: "Related terms ({n})" },
  menu_more: { id: "Menu lainnya", en: "More tools" },
  menu_projection: { id: "Globe 3D / peta 2D", en: "3D globe / 2D map" },
  menu_basemap: { id: "Peta gelap / citra satelit", en: "Dark map / satellite imagery" },
  // onboarding
  guide_title: konsol("Quick guide"),
  guide_next: { id: "Lanjut", en: "Next" },
  guide_skip: { id: "Lewati", en: "Skip" },
  guide_done: { id: "Selesai", en: "Done" },
  guide_auto: { id: "Lanjut otomatis", en: "Auto-advance" },
  // satelit: jadwal lintasan
  passes_refresh: { id: "Hitung ulang jadwal", en: "Recalculate schedule" },
  passes_title: konsol("Satellite passes over Indonesia"),
  passes_sub: { id: "12 jam ke depan · satelit strategis di orbit rendah (LEO) · dihitung dari TLE di browser", en: "Next 12 hours · strategic satellites in low Earth orbit · computed from TLE in the browser" },
  passes_now: konsol("Over Indonesia now"),
  passes_computing: { id: "Menghitung lintasan...", en: "Computing passes..." },
  passes_enter: { id: "Masuk", en: "Enter" },
  passes_duration: { id: "Lama", en: "Duration" },
  passes_dir: { id: "Arah", en: "Direction" },
  passes_alt: { id: "Tinggi", en: "Alt" },
  passes_none: { id: "Tidak ada lintasan (nyalakan lapisan satelit dulu)", en: "No passes (turn on the satellite layer first)" },
  passes_need_layer: { id: "Lapisan satelit dimatikan. Nyalakan untuk menghitung lintasan.", en: "Satellite layer is off. Turn it on to compute passes." },
  // kapal selam
  sub_fleet: { id: "Armada", en: "Fleet" },
  sub_count: { id: "Jumlah kapal selam", en: "Submarines" },
  sub_caveat: {
    id: "Kapal selam tidak memancarkan AIS dan tidak bisa dilacak secara publik. Yang ditampilkan adalah pangkalan dan jumlah armada dari sumber terbuka, bukan posisi nyata.",
    en: "Submarines broadcast no AIS and cannot be tracked publicly. What is shown are home ports and fleet sizes from open sources, not real positions.",
  },
  aircraft_category: { id: "Kategori", en: "Category" },
  // daftar pilihan saat klik kena beberapa objek
  pick_object: { id: "Pilih objek", en: "Pick an object" },
  pick_object_n: konsol("{n} objects here"),
  pick_object_more: { id: "+{n} objek lain, zoom in untuk memisahkan", en: "+{n} more, zoom in to separate them" },
  // umur data
  age_min: { id: "{n} menit lalu", en: "{n} min ago" },
  age_hour: { id: "{n} jam lalu", en: "{n} h ago" },
  age_day: { id: "{n} hari lalu", en: "{n} day ago" },
  age_days: { id: "{n} hari lalu", en: "{n} days ago" },
  unit_min: { id: "menit", en: "min" },
  unit_hour: { id: "jam", en: "h" },
  unit_days: { id: "hari", en: "days" },
  md_conclusions: { id: "Kesimpulan", en: "Conclusions" },
  md_recommendations: { id: "Saran", en: "Recommendations" },
  md_footer: {
    id: "_Skenario fiktif dan edukatif dari Eye of Garuda (eye-of-garuda.vercel.app). Posisi pangkalan dari data publik; pergerakan, waktu, dan hasil hanya ilustrasi._",
    en: "_Fictional, educational scenario from Eye of Garuda (eye-of-garuda.vercel.app). Base positions from public data; movements, timings and outcomes are illustrative._",
  },
  nuke_burns: { id: "luka bakar", en: "burns" },
  airport_military_yes: { id: "Ya (berdasarkan nama)", en: "Yes (by name)" },
  // panel data
  data_budget_title: konsol("Indonesia defense budget 2015–2026"),
  data_budget_axis: { id: "Pagu Kemhan, Rp triliun · kuning = belum terealisasi", en: "MoD budget ceiling, Rp trillion · yellow = not yet realised" },
  data_budget_yoy: { id: "{pct} dari {tahun}", en: "{pct} vs {tahun}" },
  data_budget_jump: { id: "Kenaikan terbesar: {tahun} ({pct})", en: "Biggest rise: {tahun} ({pct})" },
  data_budget_drop: { id: "penurunan terbesar: {tahun} ({pct})", en: "biggest drop: {tahun} ({pct})" },
  data_budget_cagr: { id: "Rata-rata tumbuh {pct} per tahun ({dari}–{sampai}, tanpa usulan RAPBN)", en: "Average growth {pct} a year ({dari}–{sampai}, excluding the draft budget)" },
  data_region_title: konsol("Regional comparison"),
  data_region_note: { id: "Belanja militer 2024, USD miliar · % PDB. SIPRI Milex 2024, dibulatkan.", en: "Military spending 2024, USD billion · % GDP. SIPRI Milex 2024, rounded." },
  data_region_rank: { id: "Indonesia: peringkat {usd} dari {dari} menurut nilai, peringkat {pdb} menurut % PDB.", en: "Indonesia: #{usd} of {dari} by amount, #{pdb} by % of GDP." },
  compare_title: { id: "Bandingkan dua negara", en: "Compare two countries" },
  compare_first: { id: "Negara pertama", en: "First country" },
  compare_second: { id: "Negara kedua", en: "Second country" },
  compare_swap: { id: "Tukar urutan", en: "Swap order" },
  compare_metric: { id: "Ukuran", en: "Metric" },
  compare_ratio: { id: "Rasio", en: "Ratio" },
  compare_usd: { id: "Belanja militer (USD miliar)", en: "Military spending (USD billion)" },
  compare_gdp: { id: "Belanja per PDB (%)", en: "Spending per GDP (%)" },
  compare_personnel: { id: "Personel aktif (ribu)", en: "Active personnel (thousand)" },
  compare_per_personnel: { id: "Belanja per personel (ribu USD)", en: "Spending per personnel (USD thousand)" },
  compare_note: { id: "Angka 2024 dari tabel kawasan; rasio = negara kedua dibagi negara pertama.", en: "2024 figures from the regional table; ratio = second country divided by the first." },
  compare_summary: { id: "{b} dibanding {a}: belanja {usd_b} vs {usd_a} USD miliar ({rasio}), {pdb_b}% vs {pdb_a}% PDB, {per_b} vs {per_a} ribu USD per personel.", en: "{b} vs {a}: spending {usd_b} vs {usd_a} USD billion ({rasio}), {pdb_b}% vs {pdb_a}% of GDP, {per_b} vs {per_a} USD thousand per personnel." },
  compare_csv: { id: "Unduh perbandingan (CSV)", en: "Download comparison (CSV)" },
  data_sort_by: { id: "Urutkan menurut", en: "Sort by" },
  data_sort_usd: { id: "Nilai (USD)", en: "Amount (USD)" },
  data_sort_gdp: { id: "% PDB", en: "% of GDP" },
  data_sort_personnel: { id: "Per personel", en: "Per soldier" },
  data_per_personnel: { id: "${n} rb/personel", en: "${n}k/soldier" },
  data_equipment_title: konsol("Major equipment (estimates)"),
  data_branch_summary: { id: "{jenis} jenis · {aktif} unit aktif · {pengadaan} dipesan/dibangun", en: "{jenis} types · {aktif} active units · {pengadaan} on order/in build" },
  data_branch_filter: { id: "Klik matra untuk menyaring tabel, klik lagi untuk semua", en: "Click a branch to filter the table, click again for all" },
  data_col_branch: { id: "Matra", en: "Branch" },
  data_col_equipment: { id: "Alutsista", en: "Equipment" },
  data_col_qty: { id: "Jumlah", en: "Qty" },
  data_col_status: { id: "Status", en: "Status" },
  data_download_csv: { id: "Unduh CSV", en: "Download CSV" },
  data_sources: { id: "Sumber: Kemenkeu/Nota Keuangan, SIPRI, IISS, Wikipedia. Lihat data/SUMBER_DATA.md.", en: "Sources: MoF budget notes, SIPRI, IISS, Wikipedia. See data/SUMBER_DATA.md." },
  // tentang
  about_text: {
    id: "Konsol globe interaktif untuk melihat postur pertahanan Indonesia dari luar angkasa: markas TNI, pangkalan asing di kawasan, pulau terluar, ALKI, kabel bawah laut, pesawat dan helikopter militer yang memancarkan ADS-B, satelit strategis (militer, pengintai, dan milik Indonesia), kapal dari AIS, pangkalan kapal selam, serta analisis ZEE, radius tempur, impor senjata SIPRI, lini masa insiden, dan tiga simulasi War Room. Semua dari data publik; koordinat adalah perkiraan.",
    en: "An interactive globe console for Indonesia's defense posture seen from orbit: TNI bases, foreign bases in the region, outer islands, sea lanes, undersea cables, military aircraft and helicopters broadcasting ADS-B, strategic satellites (military, imaging and Indonesian), AIS vessels, submarine home ports, plus EEZ, combat-radius, SIPRI arms-import and incident-timeline analysis, and three War Room simulations. Public data only; coordinates are approximate.",
  },
  // panel Data & budget: cek kualitas, laporan, teks bagikan
  data_q_budget_rows: { id: "Baris anggaran", en: "Budget rows" },
  data_q_year_dup: { id: "Tahun ganda", en: "Duplicate years" },
  data_q_year_gap: { id: "Tahun bolong", en: "Missing years" },
  data_q_budget_nonpos: { id: "Pagu kosong atau ≤ 0", en: "Empty or non-positive budget" },
  data_q_budget_gdp: { id: "% PDB anggaran di luar 0–10", en: "Budget % GDP outside 0–10" },
  data_q_budget_confidence: { id: "Keyakinan anggaran tidak dikenal", en: "Unknown budget confidence label" },
  data_q_budget_source: { id: "Baris anggaran tanpa sumber", en: "Budget rows without a source" },
  data_q_region_rows: { id: "Negara di kawasan", en: "Countries in the region" },
  data_q_country_dup: { id: "Negara ganda", en: "Duplicate countries" },
  data_q_usd_nonpos: { id: "Belanja kosong atau ≤ 0", en: "Empty or non-positive spending" },
  data_q_region_gdp: { id: "% PDB kawasan di luar 0–10", en: "Regional % GDP outside 0–10" },
  data_q_personnel_empty: { id: "Personel kosong", en: "Missing personnel" },
  data_q_indonesia_missing: { id: "Indonesia tidak ada di tabel", en: "Indonesia missing from the table" },
  data_q_region_confidence: { id: "Keyakinan kawasan tidak dikenal", en: "Unknown regional confidence label" },
  data_q_region_source: { id: "Baris kawasan tanpa sumber", en: "Regional rows without a source" },
  data_q_equipment_rows: { id: "Jenis alutsista", en: "Equipment types" },
  data_q_equipment_dup: { id: "Alutsista ganda dalam satu matra", en: "Duplicate equipment within a branch" },
  data_q_qty_empty: { id: "Jumlah kosong", en: "Missing quantity" },
  data_q_branch_unknown: { id: "Matra tidak dikenal", en: "Unknown branch" },
  data_q_status_unknown: { id: "Status tidak dikenal", en: "Unknown status" },
  data_q_equipment_source: { id: "Alutsista tanpa sumber", en: "Equipment without a source" },
  data_q_title: { id: "Cek kualitas data", en: "Data quality check" },
  data_q_note: { id: "Pemeriksaan otomatis atas tabel di panel ini: tahun bolong, nilai di luar rentang, baris ganda, sumber kosong. Baris bertanda perlu dicek sebelum angkanya dikutip.", en: "Automatic checks on the tables in this panel: missing years, out-of-range values, duplicate rows, empty sources. Flagged rows deserve a look before the numbers are quoted." },
  data_q_ok: { id: "Semua {total} pemeriksaan lolos", en: "All {total} checks passed" },
  data_q_attention: { id: "{n} dari {total} pemeriksaan perlu perhatian", en: "{n} of {total} checks need attention" },
  report_title: { id: "Eye of Garuda: data pertahanan Indonesia", en: "Eye of Garuda: Indonesia defense data" },
  report_generated: { id: "Dibuat", en: "Generated" },
  report_col_year: { id: "Tahun", en: "Year" },
  report_col_budget: { id: "Rp triliun", en: "Rp trillion" },
  report_col_gdp: { id: "% PDB", en: "% GDP" },
  report_col_confidence: { id: "Keyakinan", en: "Confidence" },
  report_col_country: { id: "Negara", en: "Country" },
  report_col_usd: { id: "USD miliar", en: "USD billion" },
  report_col_personnel: { id: "Personel (ribu)", en: "Personnel (thousand)" },
  data_download_md: { id: "Unduh laporan (.md)", en: "Download report (.md)" },
  data_share_budget: { id: "Anggaran pertahanan Indonesia {tahun}: Rp {rp} T ({pdb}% PDB).", en: "Indonesia's defense budget {tahun}: Rp {rp} T ({pdb}% of GDP)." },
  data_share_growth: { id: "Rata-rata tumbuh {pct}/tahun sejak {dari}.", en: "Average growth {pct}/year since {dari}." },
  data_share_rank: { id: "Di kawasan: peringkat {usd} dari {dari} menurut nilai, {pdb} menurut % PDB.", en: "Regionally: #{usd} of {dari} by amount, #{pdb} by % of GDP." },
  data_share_title: { id: "Teks ringkas untuk dibagikan", en: "Short text to share" },
  data_share_note: { id: "Maks. 280 karakter, siap ditempel ke unggahan media sosial.", en: "Max 280 characters, ready to paste into a social post." },
  data_share_copy: { id: "Salin", en: "Copy" },
  data_share_copied: { id: "Tersalin", en: "Copied" },
  cite_title: { id: "Cara mengutip", en: "How to cite" },
  cite_note: { id: "Memakai peta atau angka dari sini? Sebutkan Eye of Garuda dan, yang lebih penting, sumber data aslinya.", en: "Using a map or number from here? Credit Eye of Garuda and, more importantly, the original data sources." },
  cite_style: { id: "Gaya kutipan", en: "Citation style" },
  cite_this_app: { id: "Aplikasi ini", en: "This app" },
  cite_sources: { id: "Sumber data asli ({n})", en: "Original data sources ({n})" },
  cite_bib: { id: "Unduh semua kutipan (.bib)", en: "Download all citations (.bib)" },
  // aksesibilitas grafik di panel Data & budget
  alt_empty: { id: "Grafik belum berisi data.", en: "The chart has no data yet." },
  alt_budget: {
    id: "Grafik batang pagu Kemhan {dari}–{sampai} ({n} tahun). Tertinggi Rp {maks} T ({tmaks}), terendah Rp {min} T ({tmin}).",
    en: "Bar chart of the MoD budget ceiling {dari}–{sampai} ({n} years). Highest Rp {maks} T ({tmaks}), lowest Rp {min} T ({tmin}).",
  },
  alt_show_table: { id: "Lihat sebagai tabel", en: "Show as table" },
  alt_show_chart: { id: "Lihat sebagai grafik", en: "Show as chart" },
  alt_col_change: { id: "Perubahan", en: "Change" },
  alt_region: { id: "Perbandingan kawasan diurutkan menurut {kunci}. Tiga teratas: {daftar}.", en: "Regional comparison sorted by {kunci}. Top three: {daftar}." },
  alt_region_id: { id: "Indonesia di urutan {pos} dari {n}.", en: "Indonesia is #{pos} of {n}." },
  alt_equipment_all: { id: "Daftar alutsista utama: {n} baris dari semua matra.", en: "Major equipment list: {n} rows across all branches." },
  alt_equipment_branch: { id: "Daftar alutsista utama: {n} baris, disaring untuk {matra}.", en: "Major equipment list: {n} rows, filtered to {matra}." },
  alt_budget_low: { id: "{n} tahun (batang kuning) belum terealisasi.", en: "{n} year(s) (yellow bars) not yet realised." },
  ships_live_note: { id: "Live via aisstream.io, diperbarui tiap menit; sisanya dari snapshot 30 menit.", en: "Live via aisstream.io, refreshed every minute; the rest from the 30-minute snapshot." },
  fresh_title: { id: "Kesegaran data", en: "Data freshness" },
  change_title: { id: "Apa yang berubah", en: "What changed" },
  change_note: { id: "Data live di cabang data dibanding salinan yang terpasang saat situs dibangun. Angka naik berarti ada yang bertambah sejak versi bawaan.", en: "Live data on the data branch compared with the copy bundled when the site was built. A rising number means something was added since the bundled version." },
  change_row: { id: "{nama}: {lama} → {baru} ({delta}), versi bawaan {tgl_lama}, live {tgl_baru}", en: "{nama}: {lama} → {baru} ({delta}), bundled {tgl_lama}, live {tgl_baru}" },
  change_src_ships: { id: "Kapal AIS di snapshot", en: "AIS ships in snapshot" },
  change_src_satellites: { id: "Satelit di katalog", en: "Satellites in catalogue" },
  change_src_sipri: { id: "Impor senjata SIPRI (total TIV, juta USD)", en: "SIPRI arms imports (total TIV, USD m)" },
  change_ok: { id: "Semua {total} sumber masih sama dengan versi bawaan situs.", en: "All {total} sources still match the bundled version." },
  change_attention: { id: "{n} dari {total} sumber berubah sejak situs dibangun.", en: "{n} of {total} sources changed since the site was built." },
  change_bundled: { id: "bawaan", en: "bundled" },
  change_live: { id: "live", en: "live" },
  change_naik: { id: "bertambah", en: "up" },
  change_turun: { id: "berkurang", en: "down" },
  change_sama: { id: "sama", en: "unchanged" },
  change_kosong: { id: "tidak terbaca", en: "unreadable" },
  change_csv: { id: "Unduh perbandingan (CSV)", en: "Download comparison (CSV)" },
  change_col_source: { id: "sumber", en: "source" },
  change_col_old: { id: "versi_bawaan", en: "bundled" },
  change_col_new: { id: "live", en: "live" },
  change_col_delta: { id: "selisih", en: "delta" },
  change_col_old_date: { id: "tanggal_bawaan", en: "bundled_date" },
  change_col_new_date: { id: "tanggal_live", en: "live_date" },
  fresh_note: { id: "Cap waktu tiap sumber dibanding sekarang. Statusnya mengikuti jadwal pembaruan sumber itu.", en: "Each source's timestamp compared with now. Status follows that source's update schedule." },
  fresh_src_ships: { id: "Snapshot kapal AIS", en: "AIS ship snapshot" },
  fresh_src_satellites: { id: "Katalog satelit (TLE)", en: "Satellite catalogue (TLE)" },
  fresh_src_sipri: { id: "Impor senjata SIPRI", en: "SIPRI arms imports" },
  fresh_src_layers: { id: "Lapisan statis", en: "Static layers" },
  fresh_segar: { id: "segar", en: "fresh" },
  fresh_agak_lama: { id: "agak lama", en: "getting old" },
  fresh_lama: { id: "lama", en: "stale" },
  fresh_statis: { id: "arsip tetap", en: "fixed archive" },
  fresh_kosong: { id: "tanpa cap waktu", en: "no timestamp" },
  fresh_sched_snapshot: { id: "tiap 2 jam", en: "every 2 h" },
  fresh_sched_harian: { id: "harian", en: "daily" },
  fresh_sched_bulanan: { id: "bulanan", en: "monthly" },
  fresh_sched_statis: { id: "saat rilis", en: "on release" },
  fresh_ok: { id: "Semua {total} sumber sesuai jadwal.", en: "All {total} sources are on schedule." },
  fresh_attention: { id: "{n} dari {total} sumber perlu dicek.", en: "{n} of {total} sources need a look." },
  fresh_download: { id: "kesegaran data", en: "data freshness" },
} satisfies Kamus;

export type KunciKamus = keyof typeof KAMUS;

export function terjemah(lang: Lang, kunci: KunciKamus, ganti?: Record<string, string | number>): string {
  let teks: string = KAMUS[kunci]?.[lang] ?? kunci;
  if (ganti) {
    for (const [k, v] of Object.entries(ganti)) teks = teks.replace(`{${k}}`, String(v));
  }
  return teks;
}

/**
 * Angka dengan pemisah ribuan sesuai bahasa aktif: "12.345" (ID) atau "12,345" (EN). Nilai kosong atau
 * bukan angka jadi string kosong, supaya baris detailnya ikut disembunyikan.
 */
export function formatAngka(n: unknown, lang: Lang, desimal = 0): string {
  if (n == null || n === "") return "";
  const x = Number(n);
  if (!Number.isFinite(x)) return "";
  return x.toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
}

/** Bahasa yang pernah dipilih pengunjung, atau null kalau belum pernah memilih. */
export function langTersimpan(): Lang | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem("eog-lang");
    if (v === "en" || v === "id") return v;
  } catch {
    /* localStorage bisa diblokir */
  }
  return null;
}

export function bacaLangTersimpan(): Lang {
  return langTersimpan() ?? BAHASA_BAWAAN;
}

export function simpanLang(lang: Lang): void {
  try {
    window.localStorage.setItem("eog-lang", lang);
  } catch {
    /* abaikan */
  }
}

/** Semua kunci kamus, dipakai tes kelengkapan terjemahan. */
export const KUNCI_KAMUS = Object.keys(KAMUS) as KunciKamus[];
