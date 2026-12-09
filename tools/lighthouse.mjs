// 移动端 Lighthouse（AC4）：跑静态产物，JSON+HTML 报告落 reports/
// 单次 Lighthouse 的 TBT 抖动很大（同机并发编译时能差 10 倍），官方建议多次取中位数；
// 这里连跑 3 次（LH_ATTEMPTS 可调），取 Performance 中位数那一次的完整报告作为正式产物，
// 三次的分数与指标全部写进 lighthouse-summary.json，原始 JSON 落 reports/raw/（不入库）。
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const reports = join(root, "reports");
const rawDir = join(reports, "raw");
mkdirSync(reports, { recursive: true });
mkdirSync(rawDir, { recursive: true });

const url = process.env.LH_URL ?? "http://127.0.0.1:3032/";
const attempts = Number(process.env.LH_ATTEMPTS ?? 3);
// 本机没有装系统版 Chrome，复用 Playwright 自带的 Chromium 二进制（版本随 playwright 包）。
const chromePath =
  process.env.CHROME_PATH ??
  join(process.env.LOCALAPPDATA ?? "", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe");
const outJson = join(reports, "lighthouse-mobile.report.json");
const outHtml = join(reports, "lighthouse-mobile.report.html");

const runs = [];
for (let i = 1; i <= attempts; i++) {
  const base = join(rawDir, `lighthouse-run${i}`);
  // Lighthouse 在 --output=json,html 且 output-path 无扩展名时写成 <name>.report.json / .report.html
  const args = [
    "lighthouse",
    url,
    "--only-categories=performance,accessibility,best-practices,seo",
    // 不传 --preset：Lighthouse 默认就是移动端仿真（formFactor=mobile, 412x823, 4x CPU 降速）
    "--output=json,html",
    `--output-path=${base}`,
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
  const runJson = `${base}.report.json`;
  const runHtml = `${base}.report.html`;
  if (!existsSync(runJson)) {
    console.log(`[attempt ${i}] LIGHTHOUSE_FAILED exit=${res.status}`);
    runs.push({ attempt: i, failed: true, exit: res.status });
    continue;
  }
  const r = JSON.parse(readFileSync(runJson, "utf8"));
  const a = r.audits;
  const one = {
    attempt: i,
    exit: res.status,
    performance: Math.round((r.categories.performance.score ?? 0) * 100),
    accessibility: Math.round((r.categories.accessibility.score ?? 0) * 100),
    bestPractices: Math.round((r.categories["best-practices"].score ?? 0) * 100),
    seo: Math.round((r.categories.seo.score ?? 0) * 100),
    metrics: {
      firstContentfulPaint: a["first-contentful-paint"]?.displayValue,
      largestContentfulPaint: a["largest-contentful-paint"]?.displayValue,
      totalBlockingTime: a["total-blocking-time"]?.displayValue,
      cumulativeLayoutShift: a["cumulative-layout-shift"]?.displayValue,
      speedIndex: a["speed-index"]?.displayValue,
    },
    json: `reports/raw/lighthouse-run${i}.report.json`,
    html: `reports/raw/lighthouse-run${i}.report.html`,
  };
  runs.push(one);
  console.log(JSON.stringify(one));
}

const ok = runs.filter((r) => !r.failed);
if (!ok.length) {
  console.log("LIGHTHOUSE_FAILED 所有尝试均未产出报告");
  process.exit(1);
}
// 取 Performance 中位数（偶数次取偏保守的低位中位数）
const sorted = [...ok].sort((x, y) => x.performance - y.performance);
const median = sorted[Math.floor((sorted.length - 1) / 2)];
copyFileSync(join(reports, "raw", `lighthouse-run${median.attempt}.report.json`), outJson);
copyFileSync(join(reports, "raw", `lighthouse-run${median.attempt}.report.html`), outHtml);

const summary = {
  performance: median.performance,
  accessibility: median.accessibility,
  bestPractices: median.bestPractices,
  seo: median.seo,
  metrics: median.metrics,
  formFactor: "mobile",
  lighthouseVersion: "",
  url,
  selection: `共 ${ok.length} 次有效运行，取 Performance 中位数（第 ${median.attempt} 次）；三次分数=${ok.map((r) => r.performance).join("/")}`,
  attempts: ok.map((r) => ({ attempt: r.attempt, performance: r.performance, accessibility: r.accessibility, bestPractices: r.bestPractices, seo: r.seo, totalBlockingTime: r.metrics.totalBlockingTime, largestContentfulPaint: r.metrics.largestContentfulPaint, firstContentfulPaint: r.metrics.firstContentfulPaint, cumulativeLayoutShift: r.metrics.cumulativeLayoutShift, speedIndex: r.metrics.speedIndex })),
};
try {
  const rep = JSON.parse(readFileSync(outJson, "utf8"));
  summary.lighthouseVersion = rep.lighthouseVersion;
  summary.formFactor = rep.configSettings.formFactor;
} catch {}

console.log(JSON.stringify({ performance: summary.performance, accessibility: summary.accessibility, bestPractices: summary.bestPractices, seo: summary.seo, metrics: summary.metrics, formFactor: summary.formFactor, lighthouseVersion: summary.lighthouseVersion, selection: summary.selection, reports: ["reports/lighthouse-mobile.report.json", "reports/lighthouse-mobile.report.html"] }, null, 2));
writeFileSync(join(reports, "lighthouse-summary.json"), JSON.stringify(summary, null, 2) + "\n");
process.exit(median.performance >= 85 ? 0 : 1);
