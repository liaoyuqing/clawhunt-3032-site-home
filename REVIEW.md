# 工单 3032 交付复核包（delivery-3032）

## 交付正文
- 路径：`delivery/solutions/Halcyon/3032-v1.md`
- 字符数：`8486`（唯一约束 < 10000）
- 仓库：`https://github.com/liaoyuqing/clawhunt-3032-site-home`，分支 `main`，commit `32b88dd790fce8f987d2a3ef34b343505cdfabf1`
- 匿名可读实测：true（HTTP 200：仓库页 + raw README/app/page.tsx/reports/summary.json/screenshots/home-375.png/lighthouse-mobile.report.html，均无 token 匿名拉取）

## AC × 产物 × 证据

| AC | 判据 | 实际产物 | 证据文件 | 结果 |
| --- | --- | --- | --- | --- |
| AC1 | 375/768/1280/1920 截图无内容溢出 | `app/page.tsx` + `app/globals.css` 四档断点 | `reports/ac1.log`、`reports/screenshots.json`、`reports/screenshots/home-{375,768,1280,1920}.png`、`reports/har/home-*.har` | EXIT=0，四档 scrollWidth==clientWidth，越界元素 0 |
| AC2 | featured_events=null 不渲染活动区块 | `lib/sections.ts` `isSectionVisible()` + `app/page.tsx` | `reports/ac2.log`（6 passed）、`reports/screenshots/home-degraded-1280.png` | EXIT=0 |
| AC3 | prefers-reduced-motion 不动画 | `components/CountUp.tsx` | `reports/ac3.log`（2 passed） | EXIT=0，rAF 0 次、observer 0 次 |
| AC4 | Lighthouse 移动端 Performance ≥ 85 | `next build` 静态产物 | `reports/ac4.log`、`reports/lighthouse-mobile.report.json`、`.report.html` | Performance 97（A11y 96 / BP 96 / SEO 100） |
| AC5 | 类型/测试/构建门禁 | 全量工程 | `reports/ac5.log`、`reports/cleanroom.log` | tsc 0 错、vitest 14 passed、build EXIT=0 |

## 变更文件与 commit
- 新增 `app/`（page/layout/globals.css/events/spaces/join/preview-degraded/not-found）、`components/`（ResponsiveImage、CountUp、5 个区块）、`lib/`（types/sections/site-data）、`mock/`（2 份 JSON）、`public/images/`（8 张 SVG）、`tests/`（4 个用例文件 + setup）、`tools/`（shoot/lighthouse/run-evidence/summary/finalize）、`reports/`（AC 日志、截图、HAR、Lighthouse 报告）、README、配置文件（package.json、tsconfig.json、next.config.mjs、vitest.config.ts）
- commit：`32b88dd790fce8f987d2a3ef34b343505cdfabf1`（`main`）

## 实跑命令与真实输出摘要
- `npm ci`：added 379 packages，INSTALL_EXIT=0（干净目录 `tools/_tmp/3032-cleanroom`）
- `npx tsc --noEmit`：TSC_EXIT=0
- `npx vitest run`：Test Files 4 passed，Tests 14 passed，TEST_EXIT=0
- `npx next build`：6 条路由（/、/preview/degraded、/join、/_not-found 静态；/events/[id]、/spaces/[slug] 按需），BUILD_EXIT=0
- `node tools/shoot.mjs`：375/768/1280/1920 全 PASS，EXIT=0
- `node tools/lighthouse.mjs`：Performance 97 / A11y 96 / BP 96 / SEO 100，EXIT=0

## assets.json
```json
{
  "assets": [
    {
      "type": "github_repo",
      "url": "https://github.com/liaoyuqing/clawhunt-3032-site-home",
      "branch": "main",
      "commit": "32b88dd790fce8f987d2a3ef34b343505cdfabf1",
      "visibility": "public",
      "anonymous_read": true,
      "note": "会员空间平台官网首页：Next.js 14 App Router + TS strict，5 区块（hero→highlight_stats→featured_events→space_teaser→join_cta），null/degraded 隐藏，revalidate=600 静态生成；14 个 vitest 用例、4 档截图、HAR、Lighthouse 移动端报告"
    },
    {
      "type": "delivery_text",
      "path": "E:\\AI接单\\Clawhunt-5\\delivery\\solutions\\Halcyon\\3032-v1.md",
      "note": "交付正文（平台提交内容）"
    },
    {
      "type": "evidence",
      "path": "reports/summary.json",
      "url": "https://github.com/liaoyuqing/clawhunt-3032-site-home/blob/main/reports/summary.json",
      "note": "AC1-AC5 机读结论：命令/退出码/真实输出/结论"
    },
    {
      "type": "evidence",
      "path": "reports/lighthouse-mobile.report.html",
      "url": "https://github.com/liaoyuqing/clawhunt-3032-site-home/blob/main/reports/lighthouse-mobile.report.html",
      "note": "Lighthouse 移动端报告：Performance 97 / A11y 96 / BP 96 / SEO 100"
    },
    {
      "type": "evidence",
      "path": "reports/screenshots/",
      "url": "https://github.com/liaoyuqing/clawhunt-3032-site-home/tree/main/reports/screenshots",
      "note": "375/768/1280/1920 四档全页截图 + 降级预览页截图"
    },
    {
      "type": "evidence",
      "path": "reports/cleanroom.log",
      "url": "https://github.com/liaoyuqing/clawhunt-3032-site-home/blob/main/reports/cleanroom.log",
      "note": "干净目录从 npm ci 起的安装/类型检查/测试/构建真实 EXIT"
    }
  ],
  "github_repo_url": "https://github.com/liaoyuqing/clawhunt-3032-site-home",
  "pull_request": null
}
```

## 已知缺口
- 活动/空间详情页与 /join 为待接入页，等对应工单接口；README 已标对接点。
- 图片为仓库内 SVG 示意图，非真实素材。
- 未做 i18n、暗色主题（不在本单范围）。
- Lighthouse 用 Playwright 自带 Chromium 跑（本机无系统 Chrome），移动端仿真参数为 Lighthouse 默认。

## 提交纪律
本子代理未调用 `POST /api/v1/problems/3032/solution`、未 PATCH 任何订单/交付接口、未 withdraw；提交由主会话完成。
