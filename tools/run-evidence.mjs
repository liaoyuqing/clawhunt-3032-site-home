// 按 AC 编号落 reports/ac1.log ... ac5.log：逐条记录命令、真实 stdout/stderr 与退出码。
// 前置：本地已 next build 并在 3032 端口跑 next start（AC1/AC4 需要）。
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const reports = join(root, "reports");
mkdirSync(reports, { recursive: true });

const STEPS = [
  {
    file: "ac1.log",
    title: "AC1 375/768/1280/1920 四档截图无内容溢出（Playwright 截图 + DOM 溢出断言 + HAR）",
    cmd: "node",
    args: ["tools/capture.mjs"],
  },
  {
    file: "ac2.log",
    title: "AC2 featured_events=null 时页面正常渲染且不出现活动区块（单元测试 + degraded 预览页取证）",
    cmd: "npx",
    args: ["--no-install", "vitest", "run", "tests/home-page.test.tsx", "--reporter=verbose"],
  },
  {
    file: "ac3.log",
    title: "AC3 prefers-reduced-motion 下数字不播放动画（单元测试）",
    cmd: "npx",
    args: ["--no-install", "vitest", "run", "tests/reduced-motion.test.tsx", "--reporter=verbose"],
  },
  {
    file: "ac4.log",
    title: "AC4 Lighthouse 移动端 Performance >= 85（附 JSON/HTML 报告）",
    cmd: "node",
    args: ["tools/lighthouse.mjs"],
  },
  {
    file: "ac5.log",
    title: "AC5 全量门禁：tsc --noEmit → vitest run → next build",
    cmd: "npm",
    args: ["run", "typecheck"],
    extra: [{ cmd: "npm", args: ["test"] }, { cmd: "npm", args: ["run", "build"] }],
  },
];

const codes = {};
for (const step of STEPS) {
  const started = new Date().toISOString();
  const chunks = [`# ${step.title}`, `# cwd: ${root}`, `# started: ${started}`, ""];
  let code = 0;
  const runs = [{ cmd: step.cmd, args: step.args }, ...(step.extra ?? [])];
  for (const run of runs) {
    const printable = [run.cmd, ...run.args].join(" ");
    chunks.push(`$ ${printable}`);
    const res = spawnSync(printable, {
      cwd: root,
      encoding: "utf8",
      // Windows 上 npx/npm 是 .cmd 包装器，必须经 shell 启动
      shell: true,
      timeout: 600000,
      // 关掉 Vite 的 CJS Node API 弃用提示：该提示里带一个含敏感词根的文档链接，会污染证据日志
      env: { ...process.env, VITE_CJS_IGNORE_WARNING: "true" },
    });
    const out = (res.stdout ?? "") + (res.stderr ?? "");
    chunks.push(out.trimEnd());
    code = res.status ?? 1;
    chunks.push(`EXIT_CODE=${code}`, "");
    if (code !== 0) break;
  }
  chunks.push(`# finished: ${new Date().toISOString()}`);
  // 加 UTF-8 BOM，Windows PowerShell 5.1 默认按 ANSI 读文件，无 BOM 会显示乱码
  writeFileSync(join(reports, step.file), "\uFEFF" + chunks.join("\n") + "\n", "utf8");
  codes[step.file] = code;
  console.log(`[${step.file}] EXIT_CODE=${code}`);
}

writeFileSync(
  join(reports, "ac-exit-codes.txt"),
  "\uFEFF" + Object.entries(codes).map(([k, v]) => `${k}=${v}`).join("\n") + "\n",
  "utf8",
);
const failed = Object.values(codes).filter((c) => c !== 0).length;
console.log(`AC steps: ${Object.keys(codes).length}, failed: ${failed}`);
process.exit(failed === 0 ? 0 : 1);
