import mockHome from "@/mock/site-home.json";
import type { SiteHome } from "./types";

/** 静态再生成周期：10 分钟（需求指定 revalidate=600）。 */
export const REVALIDATE_SECONDS = 600;

/** 兜底默认值：任何字段缺失都不会让页面崩。 */
function normalize(raw: unknown): SiteHome {
  const source = (raw ?? {}) as Partial<SiteHome> & Record<string, unknown>;
  const degradedRaw = Array.isArray(source.degraded) ? source.degraded : [];
  return {
    generated_at: typeof source.generated_at === "string" ? source.generated_at : new Date(0).toISOString(),
    site:
      source.site && typeof source.site === "object"
        ? (source.site as SiteHome["site"])
        : { org_id: "00000000-0000-0000-0000-000000000000", site_id: "00000000-0000-0000-0000-000000000000", name: "会员空间平台" },
    hero: (source.hero as SiteHome["hero"]) ?? null,
    highlight_stats: (source.highlight_stats as SiteHome["highlight_stats"]) ?? null,
    featured_events: (source.featured_events as SiteHome["featured_events"]) ?? null,
    space_teaser: (source.space_teaser as SiteHome["space_teaser"]) ?? null,
    join_cta: (source.join_cta as SiteHome["join_cta"]) ?? null,
    degraded: degradedRaw.filter((item): item is string => typeof item === "string"),
  };
}

/**
 * 取首页数据：
 * - 配置了 SITE_API_BASE_URL 时，构建期向 GET /api/site/home 取数，走 600s 增量再生；
 * - 未配置（纯前端联调/mock 阶段）或取数失败时，回落到仓库内 mock JSON，构建不中断。
 */
export async function getSiteHome(): Promise<SiteHome> {
  const base = process.env.SITE_API_BASE_URL;
  if (base) {
    try {
      const response = await fetch(new URL("/api/site/home", base).toString(), {
        next: { revalidate: REVALIDATE_SECONDS, tags: ["site-home"] },
        signal: AbortSignal.timeout(5_000),
      });
      if (response.ok) return normalize(await response.json());
    } catch {
      // 接口不可用时静默降级到 mock，页面照常出静态 HTML。
    }
  }
  return normalize(mockHome);
}
