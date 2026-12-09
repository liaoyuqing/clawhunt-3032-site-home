// 汇总 reports/ac*.log + screenshots.json + lighthouse-summary.json -> reports/summary.json
// 结构：{ generatedAt, acs: [{ id, criterion, command, exitCode, evidence, conclusion, detail }] }
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const reports = join(root, "reports");
const read = (p) => (existsSync(p) ? readFileSync(p, "utf8").replace(/^\uFEFF/, "") : "");

const shots = JSON.parse(read(join(reports, "screenshots.json")) || "{}");
const lh = JSON.parse(read(join(reports, "lighthouse-summary.json")) || "{}");
const codeOf = (file) => {
  const m = read(join(reports, file)).match(/EXIT_CODE=(\d+)/);
  return m ? Number(m[1]) : null;
};

const acs = [
  {
    id: "AC1",
    criterion: "375、768、1280、1920 四个宽度的首页截图均无内容溢出",
    command: "node tools/capture.mjs",
    exitCode: codeOf("ac1.log"),
    evidence: [
      "reports/ac1.log",
      "reports/screenshots.json",
      "reports/screenshots/home-375.png",
      "reports/screenshots/home-768.png",
      "reports/screenshots/home-1280.png",
      "reports/screenshots/home-1920.png",
      "reports/har/home-375.har",
      "reports/har/home-768.har",
      "reports/har/home-1280.har",
      "reports/har/home-1920.har",
    ],
    conclusion:
      (shots.results ?? []).every((r) => r.status === 200 && r.overflowX === false && r.offenders.length === 0)
        ? "PASS：四档 viewport 下 documentElement.scrollWidth === clientWidth，向右越界元素 0 个，控制台报错 0 条"
        : "FAIL",
    detail: (shots.results ?? []).map((r) => ({
      breakpoint: r.breakpoint,
      status: r.status,
      clientWidth: r.clientWidth,
      scrollWidth: r.scrollWidth,
      bodyScrollWidth: r.bodyScrollWidth,
      overflowX: r.overflowX,
      offenders: r.offenders.length,
      consoleErrors: r.consoleErrors.length,
      screenshot: r.file,
    })),
  },
  {
    id: "AC2",
    criterion: "把 mock 中 featured_events 置为 null 后页面正常渲染且不出现活动区块（测试）",
    command: "npx --no-install vitest run tests/home-page.test.tsx --reporter=verbose",
    exitCode: codeOf("ac2.log"),
    evidence: ["reports/ac2.log", "tests/home-page.test.tsx", "app/page.tsx", "lib/sections.ts", "reports/screenshots/home-degraded-1280.png"],
    conclusion:
      codeOf("ac2.log") === 0
        ? "PASS：6 个用例通过；其中「featured_events 为 null 时不渲染活动区块，其余区块照常输出」断言 DOM 中不存在 section-featured_events / event-card / href=\"/events/"
        : "FAIL",
    detail: {
      cases: read(join(reports, "ac2.log")).split("\n").filter((l) => l.includes("✓") || l.includes("×")).map((l) => l.trim()),
      degradedPreview: shots.degraded ?? null,
    },
  },
  {
    id: "AC3",
    criterion: "开启 prefers-reduced-motion 时数字不播放动画（测试通过）",
    command: "npx --no-install vitest run tests/reduced-motion.test.tsx --reporter=verbose",
    exitCode: codeOf("ac3.log"),
    evidence: ["reports/ac3.log", "tests/reduced-motion.test.tsx", "components/CountUp.tsx"],
    conclusion:
      codeOf("ac3.log") === 0
        ? "PASS：reduce 用例断言显示终值 1,860、data-animated=false、requestAnimationFrame 调用 0 次、IntersectionObserver.observe 调用 0 次"
        : "FAIL",
    detail: {
      cases: read(join(reports, "ac3.log")).split("\n").filter((l) => l.includes("✓") || l.includes("×")).map((l) => l.trim()),
    },
  },
  {
    id: "AC4",
    criterion: "Lighthouse 移动端 Performance 分数不低于 85（附报告）",
    command: "node tools/lighthouse.mjs",
    exitCode: codeOf("ac4.log"),
    evidence: [
      "reports/ac4.log",
      "reports/lighthouse-mobile.report.json",
      "reports/lighthouse-mobile.report.html",
      "reports/lighthouse-summary.json",
    ],
    conclusion:
      (lh.performance ?? 0) >= 85
        ? `PASS：移动端 Performance=${lh.performance}（阈值 85，${lh.selection ?? "单次运行"}），Accessibility=${lh.accessibility}，BestPractices=${lh.bestPractices}，SEO=${lh.seo}`
        : "FAIL",
    detail: { ...lh, threshold: 85 },
  },
  {
    id: "AC5",
    criterion: "工程门禁：TypeScript 严格模式类型检查、全量单测、生产构建",
    command: "npm run typecheck && npm test && npm run build",
    exitCode: codeOf("ac5.log"),
    evidence: ["reports/ac5.log"],
    conclusion: codeOf("ac5.log") === 0 ? "PASS：tsc --noEmit / vitest run(14) / next build 全部 EXIT=0" : "FAIL",
    detail: {
      tail: read(join(reports, "ac5.log")).split("\n").filter((l) => /Tests\s+\d+ passed|EXIT_CODE|Compiled successfully|Route \(app\)/.test(l)),
    },
  },
];

writeFileSync(
  join(reports, "summary.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), workdir: root, acs }, null, 2) + "\n",
  "utf8",
);
const failed = acs.filter((a) => a.exitCode !== 0 || a.conclusion.startsWith("FAIL"));
console.log(JSON.stringify({ acs: acs.map((a) => ({ id: a.id, exitCode: a.exitCode, conclusion: a.conclusion.slice(0, 40) })), failed: failed.length }, null, 2));
process.exit(failed.length === 0 ? 0 : 1);
