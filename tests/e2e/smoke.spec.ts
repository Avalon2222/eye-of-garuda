import { devices, expect, test } from "@playwright/test";
import { bukaKonsol, pantauCsp, tombolTanpaNama, tombolTerpotong } from "./bantu";

/** Aksi header yang harus selalu bisa dijangkau, langsung atau lewat menu di layar sempit. */
const AKSI_HEADER = ["Search", "Help", "Data & budget", "Fullscreen"];

test("konsol terbuka dan tombol header kelihatan", async ({ page }) => {
  const csp = pantauCsp(page);
  await bukaKonsol(page);

  const header = page.getByRole("banner");
  await expect(header.getByText("EYE OF GARUDA")).toBeVisible();
  expect(await header.getByRole("button").count()).toBeGreaterThanOrEqual(3);
  // tidak ada tombol header yang terpotong tepi layar
  expect(await tombolTerpotong(page, "header button")).toEqual([]);

  const menu = page.getByTestId("menu-header");
  if ((page.viewportSize()?.width ?? 0) <= 640) {
    // layar sempit: Search tetap di header, aksi lain pindah ke menu titik tiga
    await expect(header.getByRole("button", { name: "Search" })).toBeVisible();
    await expect(menu).toBeVisible();
    await menu.click();
    const daftar = page.getByRole("menu");
    for (const nama of AKSI_HEADER.slice(1)) await expect(daftar.getByRole("menuitem", { name: nama })).toBeVisible();
    expect(await tombolTerpotong(page, "header button")).toEqual([]);
    expect(await tombolTanpaNama(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(daftar).toHaveCount(0);
  } else {
    await expect(menu).toBeHidden();
    for (const nama of AKSI_HEADER) await expect(header.getByRole("button", { name: nama, exact: true })).toBeVisible();
  }

  // halaman tidak melebar ke samping
  const melebar = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(melebar).toBeLessThanOrEqual(0);
  expect(await tombolTanpaNama(page)).toEqual([]);
  expect(csp).toEqual([]);
});

test("peta dan data lapisan termuat tanpa melanggar CSP", async ({ page }) => {
  const csp = pantauCsp(page);
  const gagal: string[] = [];
  page.on("response", (r) => {
    const u = new URL(r.url());
    if (u.pathname.startsWith("/data/") && r.status() >= 400) gagal.push(`${r.status()} ${u.pathname}`);
  });
  await bukaKonsol(page);
  await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible();
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
  expect(gagal).toEqual([]);
  expect(csp).toEqual([]);
});

test("panel bantuan jadi dialog, fokus pindah ke panel, Esc menutup", async ({ page }) => {
  await bukaKonsol(page);
  await page.keyboard.press("?");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await expect(dialog.getByRole("button", { name: "Tutup" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("asisten merender Markdown dan menampilkan model yang dipakai", async ({ page }) => {
  await page.route("**/api/chat", async (rute) => {
    const badan = rute.request().postDataJSON() as { messages: { content: string }[] };
    expect(badan.messages.at(-1)?.content).toContain("Natuna");
    await rute.fulfill({
      json: {
        jawaban: "Yang terdekat **Changi Naval Base** (Singapura), sekitar 566 km.\n\n- Operator: Singapura\n- Arah: barat daya\n@terbang: Changi Naval Base",
        model: "openai/gpt-oss-120b",
        alat: ["terdekat"],
      },
    });
  });
  await bukaKonsol(page);
  await page.getByRole("button", { name: "Tanya Garuda AI" }).click();
  const panel = page.getByRole("dialog", { name: "Garuda AI" });
  await expect(panel).toBeVisible();
  await panel.getByRole("textbox").fill("Pangkalan asing terdekat dari Natuna apa?");
  await panel.getByRole("button", { name: "Kirim" }).click();

  const log = panel.getByRole("log");
  await expect(log.locator("strong")).toHaveText("Changi Naval Base");
  await expect(log.locator("li")).toHaveCount(2);
  await expect(log).not.toContainText("**");
  await expect(log).not.toContainText("@terbang");
  await expect(panel.getByTestId("chat-mode")).toHaveText("AI mode · gpt-oss-120b");
});

test("panel detail dari tautan bersama jadi dialog dan menerima fokus", async ({ page }) => {
  await bukaKonsol(page, "/#l=tni&sel=tni-64");
  const panel = page.getByRole("dialog", { name: /Markas TNI/ });
  // panel baru muncul setelah gaya peta dan data lapisan selesai dimuat
  await expect(panel).toBeVisible({ timeout: 30_000 });
  expect(await panel.evaluate((el) => el === document.activeElement || el.contains(document.activeElement))).toBe(true);
  await panel.getByRole("button", { name: "Tutup" }).click();
  await expect(panel).toHaveCount(0);
});

test.describe("worker MapLibre (EOG-26)", () => {
  // dobel unduh kelihatan di user agent Safari iOS (2 worker = 2 request), jadi tesnya pakai UA itu
  test.use({ userAgent: devices["iPhone 13"].userAgent });

  test("cuma diunduh sekali per kunjungan", async ({ page }) => {
    const unduhWorker: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("maplibre-gl-worker")) unduhWorker.push(r.url());
    });
    await bukaKonsol(page);
    // tunggu peta benar-benar jalan (worker sudah dipakai untuk memuat ubin)
    await page.waitForFunction(() => {
      const peta = (window as unknown as { __eog?: { loaded: () => boolean } }).__eog;
      return Boolean(peta?.loaded());
    }, undefined, { timeout: 30_000 });
    expect(unduhWorker).toHaveLength(1);
  });
});

test("satelit di balik bumi tidak tergambar", async ({ page }) => {
  await bukaKonsol(page);
  interface Jendela {
    __eog?: { getCenter: () => { lng: number; lat: number }; jumpTo: (o: object) => void };
    __eogKanvas?: { satelit: { jumlah: number } | null; hits: { jenis: string; lon: number; lat: number }[] };
  }
  await page.waitForFunction(() => ((window as unknown as Jendela).__eogKanvas?.satelit?.jumlah ?? 0) > 0, null, { timeout: 40_000 });
  await page.evaluate(() => (window as unknown as Jendela).__eog!.jumpTo({ center: [116, 0], zoom: 3.4, pitch: 0, bearing: 0 }));
  // jarak sudut terjauh satelit yang tergambar dari tengah peta; lewat 130° berarti di balik bumi
  const terjauh = () =>
    page.evaluate(() => {
      const j = window as unknown as Jendela;
      const c = j.__eog!.getCenter();
      const r = Math.PI / 180;
      const sudut = j.__eogKanvas!.hits
        .filter((h) => h.jenis === "satelit")
        .map((h) => Math.acos(Math.min(1, Math.max(-1, Math.sin(c.lat * r) * Math.sin(h.lat * r) + Math.cos(c.lat * r) * Math.cos(h.lat * r) * Math.cos((h.lon - c.lng) * r)))) / r);
      return sudut.length ? Math.max(...sudut) : -1;
    });
  await expect.poll(terjauh, { timeout: 15_000 }).toBeGreaterThan(0);
  expect(await terjauh()).toBeLessThan(130);
});

test("lapisan kapal terisi dan kreditnya tampil", async ({ page }) => {
  const csp = pantauCsp(page);
  await bukaKonsol(page);
  interface Jendela {
    __eog?: { jumpTo: (o: object) => void; querySourceFeatures: (s: string) => { properties: Record<string, unknown> }[] };
  }
  await page.waitForFunction(() => Boolean((window as unknown as Jendela).__eog), null, { timeout: 40_000 });
  await page.evaluate(() => (window as unknown as Jendela).__eog!.jumpTo({ center: [108, -3], zoom: 4 }));
  const nama = () => page.evaluate(() => [...new Set((window as unknown as Jendela).__eog!.querySourceFeatures("kapal").map((f) => f.properties.nama))].sort());
  await expect.poll(nama, { timeout: 30_000 }).toEqual(["KM UJI DUA", "MV UJI SATU"]);
  await expect(page.locator(".maplibregl-ctrl-attrib a[href='https://openwaters.io/ais/']")).toHaveCount(1);
  expect(csp).toEqual([]);
});
