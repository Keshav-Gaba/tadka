// Usage: node scripts/screenshots.mjs <baseUrl> <outDir> <path1> [path2 ...]
// Takes phone (390x844) and desktop (1280x800) shots, light and dark.
import { chromium } from "@playwright/test";

const [base, out, ...paths] = process.argv.slice(2);
const sizes = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 } };
const browser = await chromium.launch();
for (const path of paths) {
  for (const [sizeName, viewport] of Object.entries(sizes)) {
    for (const scheme of ["light", "dark"]) {
      const ctx = await browser.newContext({
        viewport,
        colorScheme: scheme,
        deviceScaleFactor: 2,
        isMobile: sizeName === "phone",
        hasTouch: sizeName === "phone",
      });
      const page = await ctx.newPage();
      await page.goto(base + path, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const name = (path === "/" ? "home" : path.replace(/^\//, "").replace(/[/?=&]/g, "-"));
      await page.screenshot({ path: `${out}/${name}-${sizeName}-${scheme}.png`, fullPage: true });
      await ctx.close();
    }
  }
}
await browser.close();
console.log("saved to", out);
