// 4 档断点截图 + 无横向溢出断言（AC1）
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const shotsDir = join(root, "reports", "screenshots");
mkdirSync(shotsDir, { recursive: true });

const BASE = process.env.SITE_BASE_URL ?? "http://127.0.0.1:3032";
const BREAKPOINTS = [
  { name: "375", width: 375, height: 900, dpr: 2 },
  { name: "768", width: 768, height: 1024, dpr: 2 },
  { name: "1280", width: 1280, height: 900, dpr: 1 },
  { name: "1920", width: 1920, height: 1080, dpr: 1 },
];

const results = [];
const browser = await chromium.launch();
for (const bp of BREAKPOINTS) {
  const context = await browser.newContext({
    viewport: { width: bp.width, height: bp.height },
    deviceScaleFactor: bp.dpr,
    reducedMotion: "no-preference",
    recordHar: { path: join(root, "reports", `har/home-${bp.name}.har`), content: "embed" },
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => consoleErrors.push(String(e)));

  const response = await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForSelector('[data-testid="section-join_cta"]');
  // 让数字动画落定后再截图（避免截图卡在中间帧）
  await page.waitForTimeout(1800);
  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    // 向右越界 = 真正会造成横向滚动的内容溢出；向左越界多为 offscreen 的无障碍元素（.skip-link left:-9999），不计入溢出。
    const offenders = [];
    const offscreenLeft = [];
    for (const el of Array.from(document.querySelectorAll("body *"))) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const item = { tag: el.tagName.toLowerCase(), cls: el.className?.toString().slice(0, 60) ?? "", left: Math.round(r.left), right: Math.round(r.right) };
      if (r.right > doc.clientWidth + 1) offenders.push(item);
      else if (r.left < -1) offscreenLeft.push(item);
    }
    return {
      clientWidth: doc.clientWidth,
      scrollWidth: doc.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      overflowX: doc.scrollWidth > doc.clientWidth,
      offenders: offenders.slice(0, 10),
      offscreenLeft: offscreenLeft.slice(0, 5),
      docHeight: doc.scrollHeight,
      sectionOrder: Array.from(document.querySelectorAll("main > section")).map((s) => s.getAttribute("data-testid")),
    };
  });

  const file = join(shotsDir, `home-${bp.name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  results.push({ breakpoint: bp.name, status: response?.status() ?? 0, ...metrics, consoleErrors, file: `reports/screenshots/home-${bp.name}.png` });
  await context.close();
}

// AC2 视觉取证：degraded 预览页（featured_events=null / degraded 命中 highlight_stats）
const dctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const dpage = await dctx.newPage();
const derrors = [];
dpage.on("pageerror", (e) => derrors.push(String(e)));
await dpage.goto(BASE + "/preview/degraded", { waitUntil: "networkidle" });
const degradedState = await dpage.evaluate(() => ({
  sections: Array.from(document.querySelectorAll("main > section")).map((s) => s.getAttribute("data-testid")),
  degradedAttr: document.querySelector("main")?.getAttribute("data-degraded") ?? null,
  hasEventsHeading: document.body.innerText.includes("近期活动"),
  hasEmptyGrid: document.querySelectorAll("ul.card-grid").length,
}));
await dpage.screenshot({ path: join(shotsDir, "home-degraded-1280.png"), fullPage: true });
await dctx.close();
await browser.close();

writeFileSync(join(root, "reports", "screenshots.json"), JSON.stringify({ base: BASE, generatedAt: new Date().toISOString(), results, degraded: { ...degradedState, pageErrors: derrors } }, null, 2) + "\n");

let failed = false;
for (const r of results) {
  const ok = r.status === 200 && !r.overflowX && r.consoleErrors.length === 0;
  console.log(`[${ok ? "PASS" : "FAIL"}] ${r.breakpoint}px status=${r.status} clientWidth=${r.clientWidth} scrollWidth=${r.scrollWidth} overflowX=${r.overflowX} offenders=${r.offenders.length} consoleErrors=${r.consoleErrors.length} -> ${r.file}`);
  if (!ok) failed = true;
}
console.log(`[degraded] sections=${degradedState.sections.join(",")} degradedAttr=${degradedState.degradedAttr} hasEventsHeading=${degradedState.hasEventsHeading} eventsGrids=${degradedState.hasEmptyGrid} pageErrors=${derrors.length}`);
const degradedOk = !degradedState.sections.includes("section-featured_events") && derrors.length === 0 && degradedState.hasEmptyGrid === 0;
console.log(`[degraded] ${degradedOk ? "PASS" : "FAIL"}`);
process.exit(failed || !degradedOk ? 1 : 0);
