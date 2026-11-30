import { describe, expect, it } from "vitest";
import { JAKARTA as MONAS, R_BUMI_KM, arahAwal, arahKompas, bungkusBujur, busur, formatJarak, formatKnot, formatKoordinat, jarakKm, kakiKeMeter, koordinatDesimal, knotKeKmJam, lingkaran, titikTujuan, urlOpenStreetMap } from "@/lib/geo";

const JAKARTA: [number, number] = [106.8456, -6.2088];
const SURABAYA: [number, number] = [112.7521, -7.2575];

describe("jarakKm", () => {
  it("menghitung jarak Jakarta ke Surabaya sekitar 660 km", () => {
    const km = jarakKm(...JAKARTA, ...SURABAYA);
    expect(km).toBeGreaterThan(650);
    expect(km).toBeLessThan(675);
  });

  it("simetris dan nol untuk titik yang sama", () => {
    expect(jarakKm(...JAKARTA, ...SURABAYA)).toBeCloseTo(jarakKm(...SURABAYA, ...JAKARTA), 6);
    expect(jarakKm(...JAKARTA, ...JAKARTA)).toBe(0);
  });

  it("satu derajat bujur di khatulistiwa sekitar 111 km", () => {
    expect(jarakKm(100, 0, 101, 0)).toBeCloseTo((Math.PI / 180) * R_BUMI_KM, 3);
  });

  it("melewati garis tanggal lewat jalur pendek", () => {
    expect(jarakKm(179.5, 0, -179.5, 0)).toBeCloseTo(jarakKm(0, 0, 1, 0), 3);
  });
});

describe("titikTujuan", () => {
  it("sampai di titik yang jaraknya sesuai permintaan", () => {
    for (const arah of [0, 45, 90, 200, 315]) {
      const [lon, lat] = titikTujuan(...JAKARTA, arah, 500);
      expect(jarakKm(...JAKARTA, lon, lat)).toBeCloseTo(500, 3);
    }
  });

  it("arah 0 ke utara, arah 90 ke timur", () => {
    const utara = titikTujuan(110, 0, 0, 100);
    expect(utara[0]).toBeCloseTo(110, 6);
    expect(utara[1]).toBeGreaterThan(0);
    const timur = titikTujuan(110, 0, 90, 100);
    expect(timur[0]).toBeGreaterThan(110);
    expect(timur[1]).toBeCloseTo(0, 6);
  });

  it("menjaga bujur di rentang -180 sampai 180", () => {
    const [lon] = titikTujuan(179.9, 0, 90, 100);
    expect(lon).toBeLessThan(-179);
    expect(lon).toBeGreaterThanOrEqual(-180);
  });

  it("bujur asal di luar -180..180 tetap menghasilkan bujur normal", () => {
    const [lon, lat] = titikTujuan(106.8 + 720, -6.2, 0, 10);
    expect(lon).toBeCloseTo(106.8, 6);
    expect(jarakKm(106.8, -6.2, lon, lat)).toBeCloseTo(10, 3);
  });
});

describe("lingkaran dan busur", () => {
  it("lingkaran tertutup dan semua titiknya sejauh radius", () => {
    const ring = lingkaran(108.39, 3.94, 550, 36);
    expect(ring).toHaveLength(37);
    expect(ring[0][0]).toBeCloseTo(ring[36][0], 6);
    expect(ring[0][1]).toBeCloseTo(ring[36][1], 6);
    for (const [lon, lat] of ring) expect(jarakKm(108.39, 3.94, lon, lat)).toBeCloseTo(550, 3);
  });

  it("busur mulai dan berakhir di titik yang diminta", () => {
    const b = busur(...JAKARTA, 2.35, 48.86, 24);
    expect(b).toHaveLength(25);
    expect(b[0][0]).toBeCloseTo(JAKARTA[0], 4);
    expect(b[0][1]).toBeCloseTo(JAKARTA[1], 4);
    expect(b[24][0]).toBeCloseTo(2.35, 4);
    expect(b[24][1]).toBeCloseTo(48.86, 4);
  });

  it("busur yang melintasi garis tanggal tetap bersambung", () => {
    const b = busur(-77.0, 38.9, 106.8, -6.2, 64); // Washington -> Jakarta, lewat Pasifik
    for (let i = 1; i < b.length; i++) expect(Math.abs(b[i][0] - b[i - 1][0])).toBeLessThan(90);
    expect(b[64][0]).toBeCloseTo(106.8, 4);
    expect(b[64][1]).toBeCloseTo(-6.2, 4);
    // titik asal sama tempatnya, hanya ditulis dengan bujur yang digeser 360 derajat
    expect((((b[0][0] + 180) % 360) + 360) % 360 - 180).toBeCloseTo(-77.0, 4);
    expect(b[0][1]).toBeCloseTo(38.9, 4);
  });

  it.each([
    [0, 0, 180, 0],
    [106.8, -6.2, -73.2, 6.2], // Jakarta -> antipodanya
    [106.8, -6.2, -73.2000001, 6.2],
  ])("busur ke titik antipoda tetap rata dan sampai tujuan (%s, %s -> %s, %s)", (lon1, lat1, lon2, lat2) => {
    const n = 8;
    const b = busur(lon1, lat1, lon2, lat2, n);
    expect(b).toHaveLength(n + 1);
    const total = jarakKm(lon1, lat1, lon2, lat2);
    // tiap titik maju sama jauh di sepanjang busur, tidak menumpuk di satu tempat
    b.forEach(([lon, lat], i) => expect(jarakKm(lon1, lat1, lon, lat)).toBeCloseTo((total * i) / n, -1));
    expect(jarakKm(lon2, lat2, ...b[n])).toBeLessThan(0.001);
  });

  it("busur dua titik yang sama tidak menghasilkan NaN", () => {
    const b = busur(110, -7, 110, -7);
    expect(b.flat().every(Number.isFinite)).toBe(true);
  });
});

describe("konversi dan format", () => {
  it("knot ke km/jam dan kaki ke meter", () => {
    expect(knotKeKmJam(10)).toBeCloseTo(18.52, 6);
    expect(kakiKeMeter(1000)).toBeCloseTo(304.8, 6);
  });

  it("koordinat diberi tanda belahan bumi", () => {
    expect(formatKoordinat(106.8456, -6.2088)).toBe("6.209°S 106.846°E");
    expect(formatKoordinat(-77.0365, 38.8977)).toBe("38.898°N 77.037°W");
    expect(formatKoordinat(-0.0001, -0.0004)).toBe("0.000°N 0.000°E");
  });

  it("bujur dari salinan dunia (peta 2D) dibungkus ke -180..180", () => {
    expect(formatKoordinat(466.8456, -6.2088)).toBe("6.209°S 106.846°E");
    expect(formatKoordinat(-253.1544, -6.2088)).toBe("6.209°S 106.846°E");
    expect(bungkusBujur(180)).toBe(180);
    expect(bungkusBujur(-180)).toBe(-180);
    expect(bungkusBujur(540)).toBe(180);
    expect(bungkusBujur(-190)).toBeCloseTo(170, 9);
  });
});

describe("formatKoordinat tanpa angka", () => {
  it("koordinat NaN atau tak hingga jadi strip", () => {
    expect(formatKoordinat(Number.NaN, -6.2)).toBe("-");
    expect(formatKoordinat(106.8, Number.POSITIVE_INFINITY)).toBe("-");
  });
});

describe("lingkaran dengan jumlah titik tidak wajar", () => {
  it("n nol, pecahan, atau NaN tetap menghasilkan ring tertutup tanpa NaN", () => {
    for (const n of [0, 2, 7.5, Number.NaN]) {
      const ring = lingkaran(106.8, -6.2, 100, n);
      expect(ring.length).toBeGreaterThanOrEqual(4);
      expect(ring.flat().every(Number.isFinite)).toBe(true);
      const [awal, akhir] = [ring[0], ring[ring.length - 1]];
      expect(akhir[0]).toBeCloseTo(awal[0], 6);
      expect(akhir[1]).toBeCloseTo(awal[1], 6);
    }
  });
});

describe("busur dengan jumlah titik tidak wajar", () => {
  it("n nol, pecahan, atau NaN tetap berakhir tepat di tujuan tanpa NaN", () => {
    for (const n of [0, 2.5, 10.4, Number.NaN]) {
      const b = busur(JAKARTA[0], JAKARTA[1], SURABAYA[0], SURABAYA[1], n);
      expect(b.flat().every(Number.isFinite)).toBe(true);
      const akhir = b[b.length - 1];
      expect(akhir[0]).toBeCloseTo(SURABAYA[0], 6);
      expect(akhir[1]).toBeCloseTo(SURABAYA[1], 6);
    }
  });
});

describe("lingkaran dengan radius rusak", () => {
  it("radius_rusak_jadi_titik: NaN, negatif, dan tak hingga menghasilkan ring di titik pusat", () => {
    for (const r of [NaN, -50, Infinity, -Infinity]) {
      const ring = lingkaran(110, -5, r, 8);
      expect(ring).toHaveLength(9);
      for (const [lon, lat] of ring) {
        expect(lon).toBeCloseTo(110, 6);
        expect(lat).toBeCloseTo(-5, 6);
      }
    }
  });
});

describe("formatJarak", () => {
  it("menampilkan km dan mil laut dengan pemisah ribuan sesuai bahasa", () => {
    expect(formatJarak(1852, "id")).toBe("1.852 km · 1.000 nmi");
    expect(formatJarak(1852, "en")).toBe("1,852 km · 1,000 nmi");
  });

  it("jarak pendek memakai satu desimal, nilai tidak sah jadi strip", () => {
    expect(formatJarak(3.7, "en")).toBe("3.7 km · 2 nmi");
    expect(formatJarak(0, "id")).toBe("0 km · 0 nmi");
    expect(formatJarak(NaN, "id")).toBe("-");
    expect(formatJarak(-1, "en")).toBe("-");
  });

  it("Monas ke Surabaya sekitar 660 km", () => {
    expect(jarakKm(...MONAS, ...SURABAYA)).toBeGreaterThan(650);
  });
});

describe("arahAwal dan arahKompas", () => {
  it("arah dasar di khatulistiwa", () => {
    expect(arahAwal(100, 0, 100, 1)).toBeCloseTo(0, 6);
    expect(arahAwal(100, 0, 101, 0)).toBeCloseTo(90, 6);
    expect(arahAwal(100, 1, 100, 0)).toBeCloseTo(180, 6);
    expect(arahAwal(101, 0, 100, 0)).toBeCloseTo(270, 6);
  });

  it("Surabaya ada di timur Jakarta, Natuna di utara", () => {
    expect(arahKompas(arahAwal(...JAKARTA, ...SURABAYA), "id")).toBe("T");
    expect(arahKompas(arahAwal(...JAKARTA, 108.2, 3.9), "en")).toBe("N");
  });

  it("dibulatkan ke delapan arah dan aman untuk sudut di luar 0..360", () => {
    expect(arahKompas(22, "id")).toBe("U");
    expect(arahKompas(23, "id")).toBe("TL");
    expect(arahKompas(135, "id")).toBe("Tg");
    expect(arahKompas(-45, "en")).toBe("NW");
    expect(arahKompas(359, "en")).toBe("N");
    expect(arahKompas(NaN, "en")).toBe("-");
  });
});

describe("koordinatDesimal", () => {
  it("urutan lat, lon dengan lima desimal", () => {
    expect(koordinatDesimal(106.8272, -6.1754)).toBe("-6.17540, 106.82720");
  });

  it("bujur dari salinan dunia dibungkus, nol negatif tidak tampil", () => {
    expect(koordinatDesimal(466.8272, -0.000001)).toBe("0.00000, 106.82720");
    expect(koordinatDesimal(NaN, 1)).toBe("");
  });
});

describe("urlOpenStreetMap", () => {
  it("penanda dan pusat peta di titik yang sama", () => {
    expect(urlOpenStreetMap(108.2, 3.9)).toBe("https://www.openstreetmap.org/?mlat=3.90000&mlon=108.20000#map=12/3.90000/108.20000");
  });

  it("zoom dibatasi dan bujur dibungkus", () => {
    expect(urlOpenStreetMap(-251.8, 3.9, 25)).toContain("#map=19/3.90000/108.20000");
    expect(urlOpenStreetMap(108.2, 3.9, 0)).toContain("#map=1/");
    expect(urlOpenStreetMap(NaN, 3.9)).toBe("https://www.openstreetmap.org/");
  });
});

describe("formatKnot", () => {
  it("knot dan km/jam, desimal sesuai jenis objek", () => {
    expect(formatKnot(12.5, "en")).toBe("12.5 kt (23 km/h)");
    expect(formatKnot(12.5, "id")).toBe("12,5 kt (23 km/h)");
    expect(formatKnot(452.4, "en", 0)).toBe("452 kt (838 km/h)");
    expect(formatKnot(0, "id")).toBe("0,0 kt (0 km/h)");
  });

  it("nilai kosong atau tidak masuk akal disembunyikan", () => {
    expect(formatKnot(null, "en")).toBe("");
    expect(formatKnot("", "en")).toBe("");
    expect(formatKnot(-1, "en")).toBe("");
    expect(formatKnot("x", "id")).toBe("");
  });
});
