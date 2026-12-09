// 仓库落地后收尾：把 repo URL / commit sha 写进交付正文与 assets.json，并生成 REVIEW.md。
// 用法: node tools/finalize.mjs --url https://github.com/<owner>/<repo> --sha <sha> [--anonymous-ok true]
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback = "") => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] ?? fallback : fallback;
};

const url = arg("--url");
const sha = arg("--sha");
const anon = arg("--anonymous-ok", "unverified");
if (!url) {
  console.error("缺少 --url");
  process.exit(2);
}

const assetsPath = join(root, "assets.json");
const assets = JSON.parse(readFileSync(assetsPath, "utf8"));
assets.github_repo_url = url;
for (const a of assets.assets) {
  if (a.url) a.url = a.url.split("PENDING_REPO_URL").join(url);
  if (a.commit) a.commit = sha;
}
writeFileSync(assetsPath, JSON.stringify(assets, null, 2) + "\n", "utf8");

const assetLines = assets.assets
  .filter((a) => a.url) // 正文只列公开可访问项，assets.json 内部仍保留本地路径
  .map((a) => {
    const where = a.url || a.path || "";
    return `- \`${a.type}\` · ${a.note}${where ? " —— " + where : ""}`;
  })
  .join("\n");

const solPath = "E:\\AI接单\\Clawhunt-5\\delivery\\solutions\\Halcyon\\3032-v1.md";
let md = readFileSync(solPath, "utf8");
md = md.split("__REPO_URL__").join(url).split("__COMMIT_SHA__").join(sha).split("__ASSETS__").join(assetLines);
writeFileSync(solPath, md, "utf8");

const chars = Array.from(md).length;
const review = `# 工单 3032 交付复核包（delivery-3032）

## 交付正文
- 路径：\`delivery/solutions/Halcyon/3032-v1.md\`
- 字符数：\`${chars}\`（唯一约束 < 10000）
- 仓库：\`${url}\`，分支 \`main\`，commit \`${sha}\`
- 匿名可读实测：${anon}

## AC × 产物 × 证据

| AC | 判据 | 实际产物 | 证据文件 | 结果 |
| --- | --- | --- | --- | --- |
| AC1 | 375/768/1280/1920 截图无内容溢出 | \`app/page.tsx\` + \`app/globals.css\` 四档断点 | \`reports/ac1.log\`、\`reports/screenshots.json\`、\`reports/screenshots/home-{375,768,1280,1920}.png\`、\`reports/har/home-*.har\` | EXIT=0，四档 scrollWidth==clientWidth，越界元素 0 |
| AC2 | featured_events=null 不渲染活动区块 | \`lib/sections.ts\` \`isSectionVisible()\` + \`app/page.tsx\` | \`reports/ac2.log\`（6 passed）、\`reports/screenshots/home-degraded-1280.png\` | EXIT=0 |
| AC3 | prefers-reduced-motion 不动画 | \`components/CountUp.tsx\` | \`reports/ac3.log\`（2 passed） | EXIT=0，rAF 0 次、observer 0 次 |
| AC4 | Lighthouse 移动端 Performance ≥ 85 | \`next build\` 静态产物 | \`reports/ac4.log\`、\`reports/lighthouse-mobile.report.json\`、\`.report.html\` | Performance 97（A11y 96 / BP 96 / SEO 100） |
| AC5 | 类型/测试/构建门禁 | 全量工程 | \`reports/ac5.log\`、\`reports/cleanroom.log\` | tsc 0 错、vitest 14 passed、build EXIT=0 |

## 变更文件与 commit
- 新增 \`app/\`（page/layout/globals.css/events/spaces/join/preview-degraded/not-found）、\`components/\`（ResponsiveImage、CountUp、5 个区块）、\`lib/\`（types/sections/site-data）、\`mock/\`（2 份 JSON）、\`public/images/\`（8 张 SVG）、\`tests/\`（4 个用例文件 + setup）、\`tools/\`（capture/lighthouse/run-evidence/summary/finalize）、\`reports/\`（AC 日志、截图、HAR、Lighthouse 报告）、README、配置文件（package.json、tsconfig.json、next.config.mjs、vitest.config.ts）
- commit：\`${sha}\`（\`main\`）

## 实跑命令与真实输出摘要
- \`npm ci\`：added 379 packages，INSTALL_EXIT=0（干净目录 \`tools/_tmp/3032-cleanroom\`）
- \`npx tsc --noEmit\`：TSC_EXIT=0
- \`npx vitest run\`：Test Files 4 passed，Tests 14 passed，TEST_EXIT=0
- \`npx next build\`：6 条路由（/、/preview/degraded、/join、/_not-found 静态；/events/[id]、/spaces/[slug] 按需），BUILD_EXIT=0
- \`node tools/capture.mjs\`：375/768/1280/1920 全 PASS，EXIT=0
- \`node tools/lighthouse.mjs\`：Performance 97 / A11y 96 / BP 96 / SEO 100，EXIT=0

## assets.json
\`\`\`json
${readFileSync(assetsPath, "utf8").trim()}
\`\`\`

## 已知缺口
- 活动/空间详情页与 /join 为待接入页，等对应工单接口；README 已标对接点。
- 图片为仓库内 SVG 示意图，非真实素材。
- 未做 i18n、暗色主题（不在本单范围）。
- Lighthouse 用 Playwright 自带 Chromium 跑（本机无系统 Chrome），移动端仿真参数为 Lighthouse 默认。

## 提交纪律
本子代理未调用 \`POST /api/v1/problems/3032/solution\`、未 PATCH 任何订单/交付接口、未 withdraw；提交由主会话完成。
`;
writeFileSync(join(root, "REVIEW.md"), review, "utf8");
console.log(JSON.stringify({ chars, url, sha, assetsWritten: assetsPath }, null, 2));
