import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { eventHref, spaceHref } from "@/lib/links";
import { FeaturedEvents } from "@/components/sections/FeaturedEvents";
import { SpaceTeaser } from "@/components/sections/SpaceTeaser";
import type { EventCard, FeaturedEventsSection, SpaceCard, SpaceTeaserSection } from "@/lib/types";

/** 详情路由链接：白名单直通、其余编码、结构非法一律回落 "/"。 */
describe("lib/links 详情路由片段", () => {
  it("白名单内的 id / slug 原样保留，不做多余编码", () => {
    expect(eventHref("evt-2026-spring")).toBe("/events/evt-2026-spring");
    expect(eventHref("A.b_c~d-1")).toBe("/events/A.b_c~d-1");
    expect(spaceHref("lounge-a")).toBe("/spaces/lounge-a");
  });

  it("片段里的 / 被百分号编码，不会变成新的路径段", () => {
    const href = eventHref("a/b");
    expect(href).toBe("/events/a%2Fb");
    expect(href.split("/")).toHaveLength(3);
  });

  it("片段里的 ? 与 & 被百分号编码，不会变成查询串", () => {
    const href = spaceHref("pod?x=1&y=2");
    expect(href).toBe("/spaces/pod%3Fx%3D1%26y%3D2");
    expect(href).not.toContain("?");
  });

  it("javascript: 之类的 scheme 一律回落到首页", () => {
    expect(eventHref("javascript:alert(1)")).toBe("/");
    expect(spaceHref("data:text/html,<script>")).toBe("/");
    expect(eventHref("https://evil.example/x")).toBe("/");
  });

  it("路径穿越（..）一律回落到首页", () => {
    expect(eventHref("../etc/passwd")).toBe("/");
    expect(spaceHref("a/../../b")).toBe("/");
    expect(eventHref("..")).toBe("/");
  });

  it("空串、纯空白、超长输入回落到首页", () => {
    expect(eventHref("")).toBe("/");
    expect(eventHref("   ")).toBe("/");
    expect(spaceHref("x".repeat(65))).toBe("/");
    expect(spaceHref("x".repeat(64))).toBe("/spaces/" + "x".repeat(64));
  });

  it("空格、引号、反斜杠等注入字符不会原样出现在 href 里", () => {
    const href = eventHref('a" onmouseover="alert(1)');
    expect(href).not.toContain('"');
    expect(href).not.toContain(" ");
    expect(href.startsWith("/events/") || href === "/").toBe(true);
    expect(spaceHref("a\\b")).toBe("/");
  });

  it("正常 id 与异常 id 混合时互不影响", () => {
    expect(eventHref("evt-1")).toBe("/events/evt-1");
    expect(eventHref("bad/../id")).toBe("/");
    expect(eventHref("evt-2")).toBe("/events/evt-2");
  });
});

const event = (id: string): EventCard => ({
  id,
  org_id: "org-demo",
  site_id: "site-demo",
  title: "示例活动",
  summary: "示例摘要",
  starts_at: "2026-03-01T10:00:00+08:00",
  ends_at: "2026-03-01T12:00:00+08:00",
  location: "示例空间",
  format: "offline",
  seats_left: 12,
  tags: ["示例"],
  cover: null,
});

const space = (slug: string): SpaceCard => ({
  slug,
  org_id: "org-demo",
  site_id: "site-demo",
  name: "示例空间",
  summary: "示例摘要",
  area_sqm: 120,
  capacity: 40,
  tags: ["示例"],
  image: null,
});

/** 抽 <a href="..."> 里的 href 值，避免被 data-testid 等属性干扰。 */
function hrefs(html: string): string[] {
  return [...html.matchAll(/<a[^>]+href="([^"]*)"/g)].map((m) => m[1] ?? "");
}

describe("区块链接走 links 归一化", () => {
  it("FeaturedEvents 对异常 id 使用编码后的 href", () => {
    const section: FeaturedEventsSection = { title: "活动", subtitle: "", events: [event("a/b"), event("../x")] };
    const html = renderToStaticMarkup(createElement(FeaturedEvents, { section }));
    expect(hrefs(html)).toEqual(["/events/a%2Fb", "/"]);
  });

  it("SpaceTeaser 对异常 slug 使用编码后的 href", () => {
    const section: SpaceTeaserSection = { title: "空间", subtitle: "", spaces: [space("pod?x=1"), space("..")] };
    const html = renderToStaticMarkup(createElement(SpaceTeaser, { section }));
    expect(hrefs(html)).toEqual(["/spaces/pod%3Fx%3D1", "/"]);
    for (const href of hrefs(html)) {
      expect(href).not.toContain("?");
      expect(href).not.toContain("..");
    }
  });
});
