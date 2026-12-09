import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { SiteHome } from "@/lib/types";
import baseFixture from "@/mock/site-home.json";

/** 可变夹具：让 mock 的数据模块在每个用例里返回不同形态的响应。 */
const state: { data: SiteHome } = { data: baseFixture as unknown as SiteHome };

vi.mock("@/lib/site-data", () => ({
  REVALIDATE_SECONDS: 600,
  getSiteHome: async () => state.data,
}));

import HomePage from "@/app/page";

async function renderHome(data: SiteHome): Promise<string> {
  state.data = data;
  const element = await HomePage();
  return renderToStaticMarkup(element);
}

function clone(): SiteHome {
  return JSON.parse(JSON.stringify(baseFixture)) as SiteHome;
}

describe("首页静态渲染", () => {
  beforeEach(() => {
    state.data = clone();
  });

  it("区块顺序为 hero → highlight_stats → featured_events → space_teaser → join_cta", async () => {
    const html = await renderHome(clone());
    const order = ["section-hero", "section-highlight_stats", "section-featured_events", "section-space_teaser", "section-join_cta"];
    const positions = order.map((id) => html.indexOf(`data-testid="${id}"`));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  // AC2：featured_events 置 null 后页面正常渲染且不出现活动区块
  it("featured_events 为 null 时不渲染活动区块，其余区块照常输出", async () => {
    const data = clone();
    data.featured_events = null;
    const html = await renderHome(data);

    expect(html).not.toContain('data-testid="section-featured_events"');
    expect(html).not.toContain('id="events-title"');
    expect(html).not.toContain('data-testid="event-card"');
    expect(html).not.toContain('href="/events/');
    expect(html).toContain('data-testid="section-hero"');
    expect(html).toContain('data-testid="section-highlight_stats"');
    expect(html).toContain('data-testid="section-space_teaser"');
    expect(html).toContain('data-testid="section-join_cta"');
  });

  it("区块键出现在 degraded 列表时隐藏该区块", async () => {
    const data = clone();
    data.degraded = ["highlight_stats"];
    const html = await renderHome(data);
    expect(html).not.toContain('data-testid="section-highlight_stats"');
    expect(html).toContain('data-testid="section-hero"');
    expect(html).toContain('data-degraded="highlight_stats"');
  });

  it("空活动列表同样不渲染活动区块（无空壳）", async () => {
    const data = clone();
    data.featured_events = { title: "近期活动", subtitle: "", events: [] };
    const html = await renderHome(data);
    expect(html).not.toContain('data-testid="section-featured_events"');
  });

  it("hero 背景图为优先加载（eager + fetchpriority=high）", async () => {
    const html = await renderHome(clone());
    expect(html).toContain('loading="eager"');
    expect(html).toContain('fetchpriority="high"');
  });

  it("活动卡片与空间卡片链接指向详情路由", async () => {
    const data = clone();
    const html = await renderHome(data);
    const firstEvent = data.featured_events!.events[0]!;
    const firstSpace = data.space_teaser!.spaces[0]!;
    expect(html).toContain(`href="/events/${firstEvent.id}"`);
    expect(html).toContain(`href="/spaces/${firstSpace.slug}"`);
  });
});
