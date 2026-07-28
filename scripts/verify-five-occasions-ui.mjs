/**
 * Local UI verification: 5 occasions + occasion hero + Shop the Look.
 * Run against vite preview (default http://127.0.0.1:4173).
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const BASE = process.env.BASE || "http://127.0.0.1:4173/";
const OUT = "/opt/cursor/artifacts/screenshots";
fs.mkdirSync(OUT, { recursive: true });

const PROMPTS = [
  { id: "wedding", text: "Dress me for a wedding" },
  { id: "clubbing", text: "Outfit for clubbing tonight" },
  { id: "business", text: "Business meeting with clients" },
  { id: "black-tie", text: "Black-tie gala this Saturday" },
  { id: "resort", text: "Resort vacation linen weekend" },
];

const browser = await chromium.launch({
  executablePath: "/usr/local/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));

await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(OUT, "00-welcome.png"), fullPage: true });
console.log("welcome text", (await page.locator("body").innerText()).slice(0, 120).replace(/\n/g, " | "));

const skip = page.locator('[data-testid="welcome-skip"]');
await skip.waitFor({ timeout: 10000 });
await skip.click();
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, "01-after-skip.png"), fullPage: true });
console.log("after skip", (await page.locator("body").innerText()).slice(0, 160).replace(/\n/g, " | "));

const report = [];
for (const row of PROMPTS) {
  const homeTab = page.locator("button, a").filter({ hasText: /^Home$/i }).first();
  if (await homeTab.count()) {
    try { await homeTab.click({ timeout: 1500 }); } catch { /* ignore */ }
  }
  await page.waitForTimeout(400);

  const input = page.locator(".home-ask-input");
  await input.waitFor({ timeout: 10000 });
  await input.fill(row.text);
  await page.locator(".home-ask-row button").first().click();
  await page.locator('[data-testid="outfit-card"]').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(800);

  const card = page.locator('[data-testid="outfit-card"]').first();
  const hero = card.locator('[data-testid="outfit-hero"]');
  const heroOcc = await hero.getAttribute("data-occasion");
  const heroFile = await hero.getAttribute("data-hero-file");
  const list = card.locator('[data-testid="item-list"]');
  const listVisibleBefore = await list.isVisible().catch(() => false);
  const shopBtn = card.locator('[data-testid="shop-the-look"]');

  await card.screenshot({ path: path.join(OUT, `occasion-${row.id}-hero.png`) });
  await shopBtn.click();
  await page.waitForTimeout(600);
  const listVisibleAfter = await list.isVisible();
  const itemRows = await card.locator(".item-row").count();
  await card.screenshot({ path: path.join(OUT, `occasion-${row.id}-shop.png`) });

  const entry = {
    id: row.id,
    heroOcc,
    heroFile,
    listHiddenBeforeShop: !listVisibleBefore,
    listVisibleAfterShop: listVisibleAfter,
    itemRows,
    ok: heroOcc === row.id && !listVisibleBefore && listVisibleAfter && itemRows >= 3,
  };
  report.push(entry);
  console.log(JSON.stringify(entry));
}

fs.writeFileSync(path.join(OUT, "five-occasions-report.json"), JSON.stringify(report, null, 2));
await browser.close();
const failed = report.filter((r) => !r.ok);
if (failed.length) {
  console.error("FAILED", failed);
  process.exit(1);
}
console.log("PASS all UI occasion checks");
