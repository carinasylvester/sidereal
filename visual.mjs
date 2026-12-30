import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(process.env.SITE || "http://localhost:5174");
  const snap = async (name) => {
    await page.waitForTimeout(1600);
    await page.mouse.move(0, 0);
    await page.screenshot({ path: "docs/" + name + ".jpg", quality: 93 });
  };
  await page.waitForSelector(".ready canvas");
  await snap("home");
  await page.mouse.wheel(0, 725);
  await snap("luna");
  await page.locator(".scene:not([inert]) .pill").click();
  await page.locator(".timeline button").nth(1).click();
  await snap("detail");
  await page.keyboard.press("Escape");
  await page.locator(".brand").click();
  await page.waitForTimeout(1800);
  await page.locator("nav button").nth(1).click();
  await snap("atlas");
  await page.locator(".orbits button").filter({ hasText: "Venus" }).click();
  await page.locator(".visit").click();
  await snap("venus");
  await page.locator(".preview-text button").click();

  for (const name of [
    "Mercury",
    "Venus",
    "Earth",
    "Mars",
    "Luna",
    "Europa",
    "Jupiter",
    "Titan",
    "Saturn",
    "Full system",
    "Uranus",
    "Neptune",
    "Saturn",
  ]) {
    await page
      .locator(".plot button")
      .filter({ hasText: new RegExp("^" + name) })
      .first()
      .click();
    if (name !== "Full system")
      assert.equal(await page.locator(".zoom h2").textContent(), name);
  }
  await snap("saturn");
  await page.locator(".viewer").focus();
  await page.keyboard.press("ArrowRight");
  await page.locator(".zoom button").last().click();
  await page.keyboard.press("Escape");
  for (const [width, height, name] of [
    [820, 1180, "tablet"],
    [390, 844, "phone"],
  ]) {
    await page.setViewportSize({ width, height });
    await snap(name);
  }
  await page.locator(".hamb").click();
  await page.locator(".row").nth(1).click();
  await snap("mobile-mars");
  await page.locator(".steps button").last().click();
  await snap("mobile-europa");
  await page.locator(".hamb").click();
  await page.locator(".links button").first().click();
  await snap("mobile-atlas");
  assert.deepEqual(errors, []);
  console.log(
    "WebGL, scrolling, atlas, desktop, tablet and phone checks passed",
  );
} finally {
  await browser.close();
}
