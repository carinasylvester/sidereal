import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.SITE || "http://localhost:5174");
  await page.waitForTimeout(800);
  assert.equal(await page.locator("canvas").count(), 0);
  assert.equal(await page.locator("audio").count(), 0);
  await page.locator("nav button").nth(1).click();
  await page.locator(".satellites button").nth(2).click();
  await page.locator(".atlas .outline").click();
  await page.waitForTimeout(350);
  assert.equal(
    await page.locator(".scene:not([inert]) h1").textContent(),
    "Titan",
  );
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(350);
  assert.equal(
    await page.locator(".scene:not([inert]) h1").textContent(),
    "Saturn",
  );
  await page.locator(".scene:not([inert]) .pill").click();
  await page.keyboard.press("Escape");
  await page.locator("header .outline").click();
  const fields = page.getByRole("combobox");
  await fields.nth(0).click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  assert.equal(await fields.count(), 4);
  await fields.nth(0).click();
  await page.getByRole("option", { name: /Mars/ }).click();
  await fields.nth(1).click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await fields.nth(2).click();
  await page.getByRole("option", { name: "2" }).click();
  await fields.nth(3).click();
  await page.getByRole("option", { name: /Panorama/ }).click();
  await page.check("input[type=checkbox]");
  assert.equal(await page.locator(".total strong").textContent(), "$732,500");
  await page.fill("input[required]", "Ada Dawson");
  await page.locator("form .pill").click();
  const download = page.waitForEvent("download");
  await page.locator("dialog .pill").click();
  assert.equal((await download).suggestedFilename(), "Sidereal-Mars.png");
  assert.deepEqual(errors, []);
  console.log(
    "Fallback, map navigation, keyboard, pricing and download passed",
  );
} finally {
  await browser.close();
}
