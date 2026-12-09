// 移动端 Lighthouse（AC4）：跑静态产物，JSON+HTML 报告落 reports/
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const reports = join(root, "reports");
mkdirSync(reports, { recursive: true });

const url = process.env.LH_URL ?? "http://127.0.0.1:3032/";
// 本机没有装系统版 Chrome，复用 Playwright 自带的 Chromium 二进制（版本随 playwright 包）。
const chromePath =
  process.env.CHROME_PATH ??
  join(process.env.LOCALAPPDATA ?? "", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe");
// Lighthouse 在 --output=json,html 且 output-path 无扩展名时写成 <name>.report.json / <name>.report.html
const outJson = join(reports, "lighthouse-mobile.report.json");
const outHtml = join(reports, "lighthouse-mobile.report.html");

const args = [
  "lighthouse",
  url,
  "--only-categories=performance,accessibility,best-practices,seo",
  // 不传 --preset：Lighthouse 默认就是移动端仿真（formFactor=mobile, 412x823, 4x CPU 降速）
  "--output=json,html",
  `--output-path=${join(reports, "lighthouse-mobile")}`,

  "--chrome-flags=--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage",
  "--quiet",
  "--max-wait-for-load=60000",
];
if (chromePath && existsSync(chromePath)) {
  process.env.CHROME_PATH = chromePath;
}

const res = spawnSync(process.execPath, [join(root, "node_modules", "lighthouse", "cli", "index.js"), ...args.slice(1)], {
  cwd: root,
  encoding: "utf8",
  timeout: 300000,
  env: { ...process.env, CHROME_PATH: chromePath ?? process.env.CHROME_PATH ?? "" },
});
process.stdout.write(res.stdout ?? "");
process.stderr.write(res.stderr ?? "");

if (!existsSync(outJson)) {
  console.log("LIGHTHOUSE_FAILED exit=" + res.status);
  process.exit(1);
}
const report = JSON.parse(readFileSync(outJson, "utf8"));
const score = Math.round((report.categories.performance.score ?? 0) * 100);
const a11y = Math.round((report.categories.accessibility.score ?? 0) * 100);
const bp = Math.round((report.categories["best-practices"].score ?? 0) * 100);
const seo = Math.round((report.categories.seo.score ?? 0) * 100);
const audits = report.audits;
const metrics = {
  firstContentfulPaint: audits["first-contentful-paint"]?.displayValue,
  largestContentfulPaint: audits["largest-contentful-paint"]?.displayValue,
  totalBlockingTime: audits["total-blocking-time"]?.displayValue,
  cumulativeLayoutShift: audits["cumulative-layout-shift"]?.displayValue,
  speedIndex: audits["speed-index"]?.displayValue,
};
console.log(JSON.stringify({ performance: score, accessibility: a11y, bestPractices: bp, seo, metrics, formFactor: report.configSettings.formFactor, lighthouseVersion: report.lighthouseVersion, reports: ["reports/lighthouse-mobile.report.json", "reports/lighthouse-mobile.report.html"] }, null, 2));
writeFileSync(join(reports, "lighthouse-summary.json"), JSON.stringify({ performance: score, accessibility: a11y, bestPractices: bp, seo, metrics, formFactor: report.configSettings.formFactor, lighthouseVersion: report.lighthouseVersion, url }, null, 2) + "\n");
process.exit(score >= 85 ? 0 : 1);
