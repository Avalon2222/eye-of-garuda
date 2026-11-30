import { expect, test } from "@playwright/test";
import { bukaKonsol, tombolTerpotong } from "./bantu";

test("pencarian 'natuna' menaruh wilayah dan markas di atas landing station", async ({ page }) => {
  await bukaKonsol(page);
  const dialog = page.getByRole("dialog", { name: "Search" });
  const hasil = dialog.getByRole("listitem");
  // indeks pencarian baru lengkap setelah data lapisan selesai dimuat: buka ulang sampai ada hasil
  await expect(async () => {
    if (await dialog.count()) await page.keyboard.press("Escape");
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await page.keyboard.type("natuna");
    await expect(hasil.first()).toContainText("Laut Natuna Utara", { timeout: 1000 });
  }).toPass({ timeout: 30_000 });
  const teks = await hasil.allInnerTexts();
  const iLanal = teks.findIndex((t) => t.includes("Lanal Ranai"));
  const iLanding = teks.findIndex((t) => t.includes("Natuna, Indonesia"));
  expect(iLanal).toBeGreaterThan(-1);
  expect(iLanding === -1 || iLanal < iLanding).toBe(true);
});

test("bantuan menampilkan semua shortcut lapisan", async ({ page }) => {
  await bukaKonsol(page);
  await page.keyboard.press("?");
  const daftar = page.getByTestId("bantuan-lapisan");
  await expect(daftar).toBeVisible();
  await expect(daftar.locator(".kbd")).toHaveCount(15);
  for (const k of ["[", "]", ";", "-", "="]) await expect(daftar.locator(".kbd", { hasText: k }).first()).toBeVisible();
});

test("pencarian tetap jalan walau ubin peta belum datang", async ({ page }) => {
  // ubin basemap ditahan, jadi peta tidak pernah 'load' selama tes ini (seperti CDN ubin yang lagi lambat)
  await page.route(/tiles\.openfreemap\.org\/.*\.pbf/, () => undefined);
  await bukaKonsol(page);
  const dialog = page.getByRole("dialog", { name: "Search" });
  await expect(async () => {
    if (await dialog.count()) await page.keyboard.press("Escape");
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await page.keyboard.type("lanal ranai");
    await expect(dialog.getByRole("listitem").first()).toContainText("Lanal Ranai", { timeout: 1000 });
  }).toPass({ timeout: 20_000 });
  expect(await page.evaluate(() => Boolean((window as unknown as { __eog?: { loaded: () => boolean } }).__eog?.loaded()))).toBe(false);
});

test("kunjungan pertama: English dulu, pemilih bahasa muncul dan pilihannya disimpan", async ({ page }) => {
  await bukaKonsol(page, "/", { lang: null });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const kartu = page.getByTestId("pilih-bahasa");
  await expect(kartu).toBeVisible();
  const english = kartu.getByRole("button", { name: "English" });
  await expect(english).toHaveAttribute("aria-pressed", "true");
  // fokus di dalam kartu menghentikan hitungan tutup-otomatis, jadi tes tidak balapan dengan waktunya
  await english.focus();
  await expect(kartu.locator(".pilih-bahasa-waktu")).toHaveCSS("animation-play-state", "paused");
  // kartunya kecil, tidak menutup header, dan tidak keluar layar
  expect(await tombolTerpotong(page, "[data-testid=pilih-bahasa] button")).toEqual([]);
  const kotak = (await kartu.boundingBox())!;
  const header = (await page.getByRole("banner").boundingBox())!;
  expect(kotak.y).toBeGreaterThan(header.y + header.height);
  expect(kotak.height).toBeLessThan(170);
  expect(kotak.width).toBeLessThanOrEqual(336);
  // bukan dialog modal dan tidak menindih tombol lain: Search dan Garuda AI tetap yang teratas di posisinya
  await expect(kartu).not.toHaveAttribute("aria-modal", "true");
  for (const tombol of [page.getByRole("banner").getByRole("button", { name: "Search" }), page.getByRole("button", { name: "Ask Garuda AI" })]) {
    expect(
      await tombol.evaluate((el) => {
        const k = el.getBoundingClientRect();
        const teratas = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2);
        return el === teratas || el.contains(teratas);
      }),
    ).toBe(true);
  }

  await kartu.getByRole("button", { name: "Bahasa Indonesia" }).click();
  await expect(kartu).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  expect(await page.evaluate(() => window.localStorage.getItem("eog-lang"))).toBe("id");
  await expect(page.getByRole("button", { name: "Tanya Garuda AI" })).toBeVisible();
});

test("bahasa yang sudah dipilih diingat dan pemilihnya tidak muncul lagi", async ({ page }) => {
  await bukaKonsol(page, "/", { lang: "en" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "Ask Garuda AI" })).toBeVisible();
  // kartu biasanya muncul kurang dari sedetik setelah layar boot; tunggu lebih lama dari itu
  await page.waitForTimeout(2000);
  await expect(page.getByTestId("pilih-bahasa")).toHaveCount(0);
});

test("pemilih bahasa bisa ditutup tanpa memilih dan English tetap dipakai", async ({ page }) => {
  await bukaKonsol(page, "/", { lang: null });
  const kartu = page.getByTestId("pilih-bahasa");
  await expect(kartu).toBeVisible();
  await kartu.getByRole("button", { name: "Close" }).click();
  await expect(kartu).toHaveCount(0);
  expect(await page.evaluate(() => window.localStorage.getItem("eog-lang"))).toBe("en");
  await expect(page.getByRole("button", { name: "Ask Garuda AI" })).toBeVisible();
});
