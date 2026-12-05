import { describe, expect, it } from "vitest";
import {
  BATAS_IRAMA,
  statusKesegaran,
  waktuSah,
} from "@/lib/kesegaran";

const JAM = 3_600_000;
const SEKARANG = Date.parse("2026-12-05T04:00:00Z");

describe("waktuSah", () => {
  it("membaca ISO dan menolak teks rusak atau cap pengganti 1970", () => {
    expect(waktuSah("2026-12-04T11:06Z")?.toISOString()).toBe("2026-12-04T11:06:00.000Z");
    expect(waktuSah("2026-11-07")?.getUTCDate()).toBe(7);
    expect(waktuSah("1970-01-01T00:00:00Z")).toBeNull();
    expect(waktuSah("kemarin")).toBeNull();
    expect(waktuSah(null)).toBeNull();
    expect(waktuSah("")).toBeNull();
  });
});

describe("statusKesegaran", () => {
  it("mengikuti batas tiap irama", () => {
    expect(statusKesegaran(1 * JAM, "snapshot")).toBe("segar");
    expect(statusKesegaran(5 * JAM, "snapshot")).toBe("agak_lama");
    expect(statusKesegaran(30 * JAM, "snapshot")).toBe("lama");
    expect(statusKesegaran(30 * JAM, "harian")).toBe("segar");
    expect(statusKesegaran(40 * 24 * JAM, "bulanan")).toBe("agak_lama");
    expect(statusKesegaran(9999 * JAM, "statis")).toBe("statis");
  });

  it("umur kosong, bukan angka, atau negatif", () => {
    expect(statusKesegaran(null, "harian")).toBe("kosong");
    expect(statusKesegaran(Number.NaN, "harian")).toBe("kosong");
    expect(statusKesegaran(-5_000, "snapshot")).toBe("segar");
  });

  it("batas segar selalu lebih kecil dari batas agak lama", () => {
    for (const batas of Object.values(BATAS_IRAMA)) if (batas) expect(batas[0]).toBeLessThan(batas[1]);
  });
});
