import type { SectionKey, SiteHome } from "./types";

const SECTION_KEYS: readonly SectionKey[] = [
  "hero",
  "highlight_stats",
  "featured_events",
  "space_teaser",
  "join_cta",
];

export function isSectionKey(value: string): value is SectionKey {
  return (SECTION_KEYS as readonly string[]).includes(value);
}

/**
 * 单区块可见性判定（纯函数，便于单测）：
 * 1) 数据整体缺失 -> 不可见；
 * 2) 区块为 null -> 不可见；
 * 3) 区块键出现在 degraded 列表 -> 不可见；
 * 4) 列表型区块（活动/空间/数字）为空数组 -> 不可见（空壳不占版面）。
 * 任何异常形态都只导致「隐藏」，绝不抛出。
 */
export function isSectionVisible(data: SiteHome | null, key: SectionKey): boolean {
  if (!data) return false;
  const degraded = Array.isArray(data.degraded) ? data.degraded : [];
  if (degraded.includes(key)) return false;

  const section = data[key];
  if (section === null || section === undefined) return false;

  if (key === "featured_events") {
    const events = (section as { events?: unknown }).events;
    return Array.isArray(events) && events.length > 0;
  }
  if (key === "space_teaser") {
    const spaces = (section as { spaces?: unknown }).spaces;
    return Array.isArray(spaces) && spaces.length > 0;
  }
  if (key === "highlight_stats") {
    const stats = (section as { stats?: unknown }).stats;
    return Array.isArray(stats) && stats.length > 0;
  }
  return true;
}
