import { describe, expect, it } from "vitest";
import { isSectionKey, isSectionVisible } from "@/lib/sections";
import type { SectionKey, SiteHome } from "@/lib/types";
import baseFixture from "@/mock/site-home.json";

const base = baseFixture as unknown as SiteHome;

describe("isSectionVisible", () => {
  it("数据为 null 时全部隐藏且不抛错", () => {
    const keys: SectionKey[] = ["hero", "highlight_stats", "featured_events", "space_teaser", "join_cta"];
    for (const key of keys) {
      expect(isSectionVisible(null, key)).toBe(false);
    }
  });

  it("degraded 列表中的区块隐藏，未命中的保持可见", () => {
    const data: SiteHome = { ...base, degraded: ["featured_events", "space_teaser"] };
    expect(isSectionVisible(data, "featured_events")).toBe(false);
    expect(isSectionVisible(data, "space_teaser")).toBe(false);
    expect(isSectionVisible(data, "hero")).toBe(true);
    expect(isSectionVisible(data, "join_cta")).toBe(true);
  });

  it("字段为 undefined 或缺省时按隐藏处理", () => {
    const data = { ...base } as Partial<SiteHome>;
    delete data.join_cta;
    expect(isSectionVisible(data as SiteHome, "join_cta")).toBe(false);
  });

  it("区块键识别", () => {
    expect(isSectionKey("hero")).toBe(true);
    expect(isSectionKey("unknown_block")).toBe(false);
  });
});
