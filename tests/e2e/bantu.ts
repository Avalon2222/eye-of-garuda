import { expect, type Page } from "@playwright/test";

/** Kumpulkan pelanggaran CSP selama halaman dipakai. */
export function pantauCsp(page: Page): string[] {
  const pelanggaran: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && /Content Security Policy|Refused to/i.test(m.text())) pelanggaran.push(m.text());
  });
  return pelanggaran;
}

/** Satu kapal di Singapura dan satu di Surabaya, supaya tes tidak membebani API Open Waters yang dibatasi per alamat. */
async function palsukanKapal(page: Page) {
  const fitur = (mmsi: number, name: string, lon: number, lat: number) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: [lon, lat] },
    properties: { kind: "vessel", mmsi, name, type: 70, sog: 0, position_at: new Date().toISOString() },
  });
  await page.route("https://ais.openwaters.io/**", (rute) => {
    const barat = rute.request().url().includes("bbox=-3,");
    const isi = barat ? fitur(563000001, "MV UJI SATU", 103.9, 1.2) : fitur(525000002, "KM UJI DUA", 112.7, -7.15);
    return rute.fulfill({ json: { type: "FeatureCollection", features: [isi] }, headers: { "access-control-allow-origin": "*" } });
  });
}

/**
 * Buka konsol, lewati layar boot, dan tandai panduan sudah dilihat supaya tidak menutupi tombol.
 * Bahasa bawaan tes Indonesia (sudah "dipilih", jadi pemilih bahasa tidak muncul); `lang: null`
 * meniru kunjungan pertama yang belum pernah memilih bahasa.
 */
export async function bukaKonsol(page: Page, jalur = "/", { lang = "id" }: { lang?: "id" | "en" | null } = {}) {
  await page.addInitScript((bahasa) => {
    try {
      window.localStorage.setItem("eog-panduan-v1", "1");
      // jangan timpa pilihan yang dibuat di tengah tes saat halaman dimuat ulang
      if (bahasa && !window.localStorage.getItem("eog-lang")) window.localStorage.setItem("eog-lang", bahasa);
    } catch {
      /* penyimpanan diblokir: abaikan */
    }
  }, lang);
  await palsukanKapal(page);
  await page.goto(jalur);
  // layar boot bisa selesai sendiri sebelum sempat diklik, jadi kliknya boleh gagal
  const lewati = page.getByRole("button", { name: /Lewati|Skip/ });
  await lewati.click({ timeout: 4000 }).catch(() => undefined);
  await expect(lewati).toHaveCount(0);
  await expect(page.getByRole("banner")).toBeVisible();
}

/** Tombol yang terlihat tapi keluar dari layar (terpotong) dihitung gagal. */
export async function tombolTerpotong(page: Page, pemilih: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const lebar = document.documentElement.clientWidth;
    const tinggi = document.documentElement.clientHeight;
    const hasil: string[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      const k = el.getBoundingClientRect();
      if (k.width === 0 || k.height === 0) continue;
      if (k.left < -0.5 || k.top < -0.5 || k.right > lebar + 0.5 || k.bottom > tinggi + 0.5) hasil.push(`${el.getAttribute("aria-label") ?? el.title ?? el.textContent} @ ${Math.round(k.left)}..${Math.round(k.right)}`);
    }
    return hasil;
  }, pemilih);
}

/** Tombol tanpa nama yang bisa dibaca pembaca layar. */
export async function tombolTanpaNama(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const hasil: string[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("button, [role=button], a[href]"))) {
      const nama = (el.getAttribute("aria-label") ?? "").trim() || (el.textContent ?? "").trim();
      if (!nama) hasil.push(el.outerHTML.slice(0, 160));
    }
    return hasil;
  });
}
