import { describe, expect, it } from "vitest";
import { belanjaPerPersonel, cagrAnggaran, csvKawasan, keCsv, namaBerkasAlutsista, lonjakanTerbesar, perubahanTahunan, peringkatKawasan, ringkasMatra, saringAlutsista, urutKawasan } from "@/lib/tabelData";

describe("perubahan anggaran per tahun", () => {
  it("dibandingkan dengan tahun tepat sebelumnya, tahun bolong tidak", () => {
    const p = perubahanTahunan([
      { tahun: 2022, rp_triliun: 110 },
      { tahun: 2021, rp_triliun: 100 },
      { tahun: 2024, rp_triliun: 200 },
      { tahun: 2025, rp_triliun: 150 },
    ]);
    expect(p.map((x) => x.tahun)).toEqual([2021, 2022, 2024, 2025]);
    expect(p[0].persen).toBeNull();
    expect(p[1].persen).toBeCloseTo(10);
    expect(p[2].persen).toBeNull();
    expect(p[3].persen).toBeCloseTo(-25);
  });

  it("kenaikan dan penurunan terbesar", () => {
    const l = lonjakanTerbesar([
      { tahun: 2020, rp_triliun: 100 },
      { tahun: 2021, rp_triliun: 120 },
      { tahun: 2022, rp_triliun: 108 },
      { tahun: 2023, rp_triliun: 216 },
    ]);
    expect(l.naik?.tahun).toBe(2023);
    expect(l.naik?.persen).toBeCloseTo(100);
    expect(l.turun?.tahun).toBe(2022);
    expect(lonjakanTerbesar([{ tahun: 2020, rp_triliun: 1 }])).toEqual({ naik: null, turun: null });
  });
});

describe("CAGR anggaran", () => {
  it("tahun berkeyakinan rendah tidak jadi titik akhir", () => {
    const c = cagrAnggaran([
      { tahun: 2020, rp_triliun: 100, keyakinan: "sedang" },
      { tahun: 2022, rp_triliun: 121, keyakinan: "sedang" },
      { tahun: 2023, rp_triliun: 400, keyakinan: "rendah" },
    ]);
    expect(c).not.toBeNull();
    expect(c?.dari).toBe(2020);
    expect(c?.sampai).toBe(2022);
    expect(c?.persen).toBeCloseTo(10);
  });

  it("kurang dari dua tahun yang sah menghasilkan null", () => {
    expect(cagrAnggaran([{ tahun: 2020, rp_triliun: 100 }, { tahun: 2021, rp_triliun: 0 }])).toBeNull();
  });
});

describe("peringkat kawasan", () => {
  const kawasan = [
    { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8 },
    { negara: "Indonesia", usd_miliar: 10.6, persen_pdb: 0.8 },
    { negara: "Thailand", usd_miliar: 5.9, persen_pdb: 1.1 },
    { negara: "Malaysia", usd_miliar: 4.2, persen_pdb: 0.8 },
  ];

  it("nominal tinggi tapi % PDB rendah, nilai seri berbagi peringkat", () => {
    expect(peringkatKawasan(kawasan, "Indonesia")).toEqual({ usd: 2, pdb: 3, dari: 4 });
    expect(peringkatKawasan(kawasan, "Malaysia")?.pdb).toBe(3);
  });

  it("negara yang tidak ada menghasilkan null", () => {
    expect(peringkatKawasan(kawasan, "Brunei")).toBeNull();
  });
});

describe("urutan kawasan", () => {
  const kawasan = [
    { negara: "Indonesia", usd_miliar: 10.6, persen_pdb: 0.8 },
    { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8 },
    { negara: "Malaysia", usd_miliar: 4.2, persen_pdb: 0.8 },
    { negara: "Brunei", usd_miliar: Number.NaN, persen_pdb: 2.9 },
  ];

  it("menurut nilai USD atau % PDB, seri diurut nama, nilai kosong di belakang", () => {
    expect(urutKawasan(kawasan, "usd").map((d) => d.negara)).toEqual(["Singapura", "Indonesia", "Malaysia", "Brunei"]);
    expect(urutKawasan(kawasan, "pdb").map((d) => d.negara)).toEqual(["Brunei", "Singapura", "Indonesia", "Malaysia"]);
    expect(kawasan[0].negara).toBe("Indonesia");      // data asli tidak diubah
  });
});

describe("belanja per personel", () => {
  it("USD miliar per ribu personel jadi ribu USD per orang", () => {
    expect(belanjaPerPersonel({ negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8, personel_ribu: 51 })).toBeCloseTo(292.16, 1);
    expect(belanjaPerPersonel({ negara: "X", usd_miliar: 1, persen_pdb: 1, personel_ribu: 0 })).toBeNull();
    expect(belanjaPerPersonel({ negara: "Y", usd_miliar: 1, persen_pdb: 1 })).toBeNull();
  });

  it("bisa dipakai untuk mengurutkan kawasan", () => {
    const kawasan = [
      { negara: "Indonesia", usd_miliar: 10.6, persen_pdb: 0.8, personel_ribu: 400 },
      { negara: "Singapura", usd_miliar: 14.9, persen_pdb: 2.8, personel_ribu: 51 },
      { negara: "Tanpa data", usd_miliar: 3, persen_pdb: 1 },
    ];
    expect(urutKawasan(kawasan, "personel").map((d) => d.negara)).toEqual(["Singapura", "Indonesia", "Tanpa data"]);
  });
});

describe("ringkasan alutsista per matra", () => {
  it("aktif vs pengadaan, jumlah kosong dihitung 0, urutan AD-AL-AU", () => {
    const r = ringkasMatra([
      { matra: "AU", nama: "Rafale", jumlah: 42, status: "dipesan 2022; pengiriman mulai 2026" },
      { matra: "AU", nama: "F-16", jumlah: 33, status: "aktif" },
      { matra: "AU", nama: "Su-27/30", jumlah: null, status: "aktif" },
      { matra: "AL", nama: "Scorpene", jumlah: 2, status: "dibangun" },
      { matra: "AD", nama: "Leopard 2", jumlah: 103, status: " Aktif" },
    ]);
    expect(r.map((x) => x.matra)).toEqual(["AD", "AL", "AU"]);
    expect(r[2]).toEqual({ matra: "AU", jenis: 3, aktif: 33, pengadaan: 42 });
    expect(r[0].aktif).toBe(103);
    expect(r[1]).toEqual({ matra: "AL", jenis: 1, aktif: 0, pengadaan: 2 });
  });
});

describe("saring alutsista per matra", () => {
  const data = [
    { matra: "AD", nama: "Leopard 2", jumlah: 103, status: "aktif" },
    { matra: "al ", nama: "Scorpene", jumlah: 2, status: "dibangun" },
    { matra: "AU", nama: "Rafale", jumlah: 42, status: "dipesan" },
  ];

  it("null berarti semua, matra lain disaring tanpa peduli huruf dan spasi", () => {
    expect(saringAlutsista(data, null)).toHaveLength(3);
    expect(saringAlutsista(data, "AL").map((a) => a.nama)).toEqual(["Scorpene"]);
    expect(saringAlutsista(data, "ud")).toEqual([]);
  });
});

describe("ekspor CSV", () => {
  it("kolom sesuai urutan, sel berkoma/berkutip dibungkus, nilai kosong jadi sel kosong", () => {
    const csv = keCsv(
      [
        { matra: "AU", nama: 'Su-27/30 "Flanker"', jumlah: null, status: "dipesan 2022, kirim 2026" },
        { matra: "AD", nama: "Leopard 2", jumlah: 103, status: "aktif" },
      ],
      ["nama", "jumlah", "status"],
    );
    expect(csv.startsWith("\ufeff")).toBe(true);
    expect(csv.slice(1).split("\n")).toEqual([
      "nama,jumlah,status",
      '"Su-27/30 ""Flanker""",,"dipesan 2022, kirim 2026"',
      "Leopard 2,103,aktif",
      "",
    ]);
  });
});

describe("CSV perbandingan kawasan", () => {
  it("mengikuti urutan aktif dan menambah kolom per personel", () => {
    const { nama, isi } = csvKawasan(
      [
        { negara: "Indonesia", usd_miliar: 9.2, persen_pdb: 0.7, personel_ribu: 404, keyakinan: "sedang", sumber: "SIPRI" },
        { negara: "Singapura", usd_miliar: 13.2, persen_pdb: 2.8, personel_ribu: 51, keyakinan: "tinggi", sumber: "SIPRI" },
        { negara: "Malaysia", usd_miliar: 4.3, persen_pdb: 1.0, sumber: "SIPRI, IISS" },
      ],
      "personel",
    );
    expect(nama).toBe("perbandingan_kawasan_personel.csv");
    expect(isi.slice(1).split("\n")).toEqual([
      "negara,usd_miliar,persen_pdb,personel_ribu,per_personel_ribu_usd,keyakinan,sumber",
      "Singapura,13.2,2.8,51,258.8,tinggi,SIPRI",
      "Indonesia,9.2,0.7,404,22.8,sedang,SIPRI",
      'Malaysia,4.3,1,,,,"SIPRI, IISS"',
      "",
    ]);
  });

  it("urutan USD dan PDB menghasilkan nama berkas berbeda", () => {
    const data = [
      { negara: "A", usd_miliar: 1, persen_pdb: 3 },
      { negara: "B", usd_miliar: 2, persen_pdb: 1 },
    ];
    expect(csvKawasan(data, "usd").isi.split("\n")[1]).toMatch(/^B,/);
    expect(csvKawasan(data, "pdb").isi.split("\n")[1]).toMatch(/^A,/);
    expect(csvKawasan(data, "pdb").nama).toBe("perbandingan_kawasan_pdb.csv");
  });
});

describe("CSV aman dibuka di spreadsheet", () => {
  it("teks yang mirip rumus diberi awalan kutip, angka negatif tidak", () => {
    const csv = keCsv(
      [
        { nama: "=HYPERLINK(\"http://contoh\")", catatan: "+62 untuk Indonesia", nilai: -3.5, teks: "-12" },
        { nama: "@SUM(A1)", catatan: "-- belum ada", nilai: 2, teks: "–" },
      ],
      ["nama", "catatan", "nilai", "teks"],
    );
    expect(csv.slice(1).split("\n")).toEqual([
      "nama,catatan,nilai,teks",
      '"\'=HYPERLINK(""http://contoh"")",\'+62 untuk Indonesia,-3.5,-12',
      "'@SUM(A1),'-- belum ada,2,–",
      "",
    ]);
  });
});

describe("nama berkas CSV alutsista", () => {
  it("menyebut matra yang sedang disaring", () => {
    expect(namaBerkasAlutsista(null)).toBe("alutsista.csv");
    expect(namaBerkasAlutsista("TNI AL")).toBe("alutsista_tni-al.csv");
    expect(namaBerkasAlutsista("Angkatan Udara (TNI-AU)")).toBe("alutsista_angkatan-udara-tni-au.csv");
    expect(namaBerkasAlutsista("  ")).toBe("alutsista.csv");
  });
});
