import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { bacaData, DIR_DATA } from "./bantu";
import { GLOSARIUM } from "@/lib/glosarium";
import { terjemah } from "@/lib/i18n";
import { hitungKelompok, labelSumber, N_BAWAAN, peringkatKompetisi, PILIHAN_N, SUMBER_BAWAAN, SUMBER_KLASEMEN, susunKlasemen, teksKlasemen, teksPangsa, type KoleksiKlasemen } from "@/lib/klasemen";
import { csvKlasemen } from "@/lib/klasemen";
import { lapisanDariId } from "@/lib/layers";
import { jawabFaq } from "@/lib/pengetahuan";
import { TIPS } from "@/lib/tips";

const MARKAS: KoleksiKlasemen = {
  features: [
    { properties: { nama: "Kodam V", provinsi: "Jawa Timur", matra: "AD" } },
    { properties: { nama: "Lanal", provinsi: "Jawa Timur ", matra: "AL" } },
    { properties: { nama: "Kodam IV", provinsi: "Jawa Tengah", matra: "AD" } },
    { properties: { nama: "Lanud", provinsi: "Jawa Tengah", matra: "AU" } },
    { properties: { nama: "Kodam I", provinsi: "Aceh", matra: "AD" } },
    { properties: { nama: "Pos", provinsi: "", matra: "AD" } },
    { properties: { nama: "Pos 2", matra: "AD" } },
    { properties: null },
  ],
};
const KAPAL_SELAM: KoleksiKlasemen = {
  features: [
    { properties: { negara: "Jepang", jumlah: 22 } },
    { properties: { negara: "Korea Selatan", jumlah: 19 } },
    { properties: { negara: "Indonesia", jumlah: 4 } },
    { properties: { negara: "Indonesia", jumlah: "x" } },
  ],
};
const TNI_PROV = SUMBER_KLASEMEN[0];
const SELAM = SUMBER_KLASEMEN.find((s) => s.kunci === "kapalselam-negara")!;

describe("hitungKelompok", () => {
  it("menghitung fitur per nilai properti, memangkas spasi, dan mencatat yang kosong", () => {
    const { kelompok, kosong } = hitungKelompok(MARKAS, "provinsi");
    expect([...kelompok.entries()]).toEqual([
      ["Jawa Timur", { nilai: 2, fitur: 2 }],
      ["Jawa Tengah", { nilai: 2, fitur: 2 }],
      ["Aceh", { nilai: 1, fitur: 1 }],
    ]);
    expect(kosong).toBe(3);
  });

  it("bobot dijumlahkan per kelompok; bobot bukan angka dihitung 0 tetapi fiturnya tetap dihitung", () => {
    const { kelompok, kosong } = hitungKelompok(KAPAL_SELAM, "negara", "jumlah");
    expect(kelompok.get("Indonesia")).toEqual({ nilai: 4, fitur: 2 });
    expect(kelompok.get("Jepang")).toEqual({ nilai: 22, fitur: 1 });
    expect(kosong).toBe(0);
    expect(hitungKelompok({}, "negara").kelompok.size).toBe(0);
  });
});

describe("peringkatKompetisi", () => {
  it("nilai sama berbagi posisi dan posisi berikutnya dilompati", () => {
    expect(peringkatKompetisi([9, 9, 9, 3])).toEqual([1, 1, 1, 4]);
    expect(peringkatKompetisi([5, 4, 4, 2, 1])).toEqual([1, 2, 2, 4, 5]);
    expect(peringkatKompetisi([])).toEqual([]);
  });
});

describe("susunKlasemen", () => {
  it("urut menurun, seri menurut nama, pangsa dari total, sisa dilipat", () => {
    const h = susunKlasemen(MARKAS, TNI_PROV, 2);
    expect(h.baris.map((r) => [r.peringkat, r.nama, r.nilai, Math.round(r.pangsa!)])).toEqual([
      [1, "Jawa Tengah", 2, 40],
      [1, "Jawa Timur", 2, 40],
    ]);
    expect(h.sisa).toEqual({ kelompok: 1, nilai: 1, fitur: 1, pangsa: 20 });
    expect(h.total).toBe(5);
    expect(h.jumlahKelompok).toBe(3);
    expect(h.kosong).toBe(3);
    expect(h.n).toBe(2);
  });

  it("tanpa sisa kalau N mencakup semua, N dibulatkan minimal 1, dan total nol memberi pangsa null", () => {
    const semua = susunKlasemen(MARKAS, TNI_PROV, 10);
    expect(semua.sisa).toBeNull();
    expect(semua.baris.map((r) => r.peringkat)).toEqual([1, 1, 3]);
    expect(semua.n).toBe(3);
    expect(susunKlasemen(MARKAS, TNI_PROV, 0).baris).toHaveLength(1);
    const nol = susunKlasemen({ features: [{ properties: { negara: "A", jumlah: 0 } }, { properties: { negara: "B", jumlah: 0 } }] }, SELAM, 1);
    expect(nol.baris[0].pangsa).toBeNull();
    expect(nol.sisa?.pangsa).toBeNull();
    expect(susunKlasemen({}, TNI_PROV).baris).toEqual([]);
  });

  it("bobot kapal selam: Indonesia dijumlahkan dari dua pangkalan", () => {
    const h = susunKlasemen(KAPAL_SELAM, SELAM, 5);
    expect(h.baris.map((r) => [r.nama, r.nilai, r.fitur])).toEqual([
      ["Jepang", 22, 1],
      ["Korea Selatan", 19, 1],
      ["Indonesia", 4, 2],
    ]);
    expect(h.total).toBe(45);
  });
});

describe("teks", () => {
  it("pangsa satu desimal ikut bahasa, strip kalau tak terdefinisi", () => {
    expect(teksPangsa(40.25, "id")).toBe("40,3%");
    expect(teksPangsa(40.25, "en")).toBe("40.3%");
    expect(teksPangsa(100, "id")).toBe("100,0%");
    expect(teksPangsa(null, "en")).toBe("—");
    expect(teksPangsa(Number.NaN, "id")).toBe("—");
  });

  it("ringkasan satu kalimat dalam dua bahasa, dan pesan kosong", () => {
    const h = susunKlasemen(MARKAS, TNI_PROV, 2);
    expect(teksKlasemen(h, "id")).toBe("Markas TNI per provinsi: Jawa Tengah di posisi 1 dengan 2 (40,0% dari total); 2 teratas dari 3 kelompok.");
    expect(teksKlasemen(h, "en")).toBe("TNI bases by province: Jawa Tengah ranks first with 2 (40.0% of the total); top 2 of 3 groups.");
    expect(teksKlasemen(susunKlasemen({}, TNI_PROV), "en")).toBe(terjemah("en", "rank_empty"));
    expect(labelSumber(SELAM, "en")).toBe("Submarines by country (hull count)");
  });
});

describe("SUMBER_KLASEMEN dan data asli", () => {
  it("kunci unik, lapisan ada di peta, berkas ada di public/data, label diterjemahkan", () => {
    const kunci = SUMBER_KLASEMEN.map((s) => s.kunci);
    expect(new Set(kunci).size).toBe(kunci.length);
    expect(SUMBER_BAWAAN).toBe(SUMBER_KLASEMEN[0]);
    expect(PILIHAN_N).toContain(N_BAWAAN);
    for (const s of SUMBER_KLASEMEN) {
      expect(lapisanDariId(s.lapisan)?.berkas, s.kunci).toBe(s.berkas);
      expect(existsSync(path.join(DIR_DATA, s.berkas)), s.berkas).toBe(true);
      expect(terjemah("id", s.label), s.kunci).not.toBe(s.label);
      expect(terjemah("en", s.label), s.kunci).not.toBe(terjemah("id", s.label));
    }
  });

  it("setiap sumber punya minimal dua kelompok di data asli dan tidak ada titik yang hilang", () => {
    for (const s of SUMBER_KLASEMEN) {
      const data = bacaData<KoleksiKlasemen>(s.berkas);
      const h = susunKlasemen(data, s, 5);
      expect(h.jumlahKelompok, s.kunci).toBeGreaterThanOrEqual(2);
      expect(h.kosong, s.kunci).toBe(0);
      const fitur = h.baris.reduce((a, r) => a + r.fitur, 0) + (h.sisa?.fitur ?? 0);
      expect(fitur, s.kunci).toBe(data.features!.length);
      expect(h.baris[0].peringkat).toBe(1);
    }
  });

  it("markas TNI per provinsi: Jawa Timur di posisi 1 dan sebagian besar markas AD", () => {
    const data = bacaData<KoleksiKlasemen>("markas_tni.geojson");
    expect(susunKlasemen(data, TNI_PROV, 3).baris[0].nama).toBe("Jawa Timur");
    const matra = susunKlasemen(data, SUMBER_KLASEMEN[1], 4);
    expect(matra.baris[0].nama).toBe("AD");
    expect(matra.baris[0].pangsa!).toBeGreaterThan(50);
  });
});

describe("csvKlasemen", () => {
  it("angka mentah, baris sisa tanpa peringkat, nama berkas menyebut sumber dan N", () => {
    const h = susunKlasemen(MARKAS, TNI_PROV, 2);
    const { nama, isi } = csvKlasemen(h, "id");
    expect(nama).toBe("klasemen_tni-provinsi_2.csv");
    const baris = isi.replace(/^﻿/, "").trimEnd().split("\n");
    expect(baris[0]).toBe("peringkat,kelompok,nilai,fitur,pangsa_persen");
    expect(baris[1]).toBe("1,Jawa Tengah,2,2,40");
    expect(baris[3]).toBe(",1 kelompok lain,1,1,20");
    expect(csvKlasemen(susunKlasemen(MARKAS, TNI_PROV, 10), "en").isi).not.toContain("other groups");
  });
});

describe("Garuda AI menjawab soal klasemen", () => {
  it("menunjuk ke bagian Klasemen lapisan di panel data", () => {
    expect(jawabFaq("provinsi mana yang paling banyak markasnya?", "id")?.teks).toContain("Klasemen lapisan");
    expect(jawabFaq("tampilkan klasemen", "id")?.teks).toContain("Klasemen lapisan");
    expect(jawabFaq("which province has the most bases?", "en")?.teks).toContain("Layer leaderboard");
    expect(jawabFaq("show me the leaderboard", "en")?.teks).toContain("Layer leaderboard");
    expect(jawabFaq("bandingkan indonesia dengan singapura", "id")?.teks).toContain("Bandingkan dua negara");
  });
});

describe("glosarium", () => {
  it("punya Klasemen yang merujuk ke bagian baru dan lapisan pangkalan asing", () => {
    const e = GLOSARIUM.find((x) => x.kunci === "klasemen")!;
    expect(e.istilah).toEqual({ id: "Klasemen", en: "Leaderboard" });
    expect(e.arti.id).toContain("peringkat kompetisi");
    expect(e.arti.en).toContain("competition ranking");
    expect(e.lapisan).toBe("asing");
  });
});

describe("tip harian", () => {
  it("ada tip klasemen yang membuka panel data", () => {
    const tip = TIPS.find((t) => t.kunci === "klasemen")!;
    expect(tip.tombol).toBe("D");
    expect(tip.aksi).toEqual({ panel: "data" });
    expect(tip.teks.id.toLowerCase()).toContain("klasemen");
    expect(tip.teks.en.toLowerCase()).toContain("leaderboard");
  });
});
