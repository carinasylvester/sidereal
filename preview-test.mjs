import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(process.env.SITE || "http://localhost:4189");
    await p.waitForSelector(".ready canvas");
    const click = async (s) =>
      mobile ? p.locator(s).tap() : p.locator(s).click();
    const snap = async (name) => {
      await p.waitForTimeout(350);
      await p.screenshot({
        path: "docs/" + (mobile ? "mobile-" : "") + name + ".jpg",
        quality: 93,
      });
    };
    await click(mobile ? ".hamb" : "nav button:first-child");
    await snap("index");
    await click(".future button:nth-child(2)");
    await p.waitForSelector(".viewer canvas");
    for (const name of ["Venus", "Mercury", "Jupiter", "Uranus", "Neptune"]) {
      if (name === "Jupiter") await click(".ranges button:nth-child(2)");
      if (name === "Uranus") await click(".ranges button:last-child");
      await p.locator(".orbits button").filter({ hasText: name }).click();
      await p.waitForTimeout(160);
      assert(
        (await p.locator(".visit").textContent()).startsWith("Visit " + name),
      );
      const frame = () => p.locator(".viewer canvas").screenshot();
      const first = await frame();
      await click('[aria-label="Zoom in"]');
      await p.waitForTimeout(130);
      const second = await frame();
      assert(!first.equals(second), name + " failed to zoom");
      await click('[aria-label="Zoom out"]');
      await p.waitForTimeout(130);
      assert.equal(await p.locator("output").innerText(), "100%");
      const last = await frame();
      assert(last.equals(first), name + " failed to reset");
      if (name === "Jupiter") await snap("jupiter");
      await click(".visit");
      assert.equal(
        await p
          .locator(".preview-text .mono")
          .innerText()
          .then((s) => s.toLowerCase()),
        "coming soon",
      );
      if (name === "Venus") await snap("venus");
      await click(".preview-text button");
    }
    assert.deepEqual(errors, []);
    console.log(mobile ? "Phone passed" : "Desktop passed");
    await p.close();
  }
} finally {
  await b.close();
}
