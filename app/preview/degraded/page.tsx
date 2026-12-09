import mockDegraded from "@/mock/site-home.degraded.json";
import { FeaturedEvents } from "@/components/sections/FeaturedEvents";
import { Hero } from "@/components/sections/Hero";
import { HighlightStats } from "@/components/sections/HighlightStats";
import { JoinCta } from "@/components/sections/JoinCta";
import { SpaceTeaser } from "@/components/sections/SpaceTeaser";
import { isSectionVisible } from "@/lib/sections";
import type { SiteHome } from "@/lib/types";

/**
 * 联调预览页：直接吃 mock/site-home.degraded.json（featured_events=null、
 * space_teaser.spaces=[]、degraded=["highlight_stats"]），
 * 用于人工核对「区块缺失时页面正常、不报错、不留空壳」。
 */
export const revalidate = 600;
export const dynamic = "force-static";

const data = mockDegraded as unknown as SiteHome;

export default function DegradedPreviewPage() {
  const eventsVisible = isSectionVisible(data, "featured_events");
  const hero =
    data.hero && !eventsVisible && data.hero.secondary_cta?.href.startsWith("#")
      ? { ...data.hero, secondary_cta: null }
      : data.hero;

  return (
    <main id="main" data-testid="home-page" data-degraded={data.degraded.join(",")}>
      {isSectionVisible(data, "hero") && hero ? <Hero section={hero} /> : null}
      {isSectionVisible(data, "highlight_stats") && data.highlight_stats ? (
        <HighlightStats section={data.highlight_stats} />
      ) : null}
      {isSectionVisible(data, "featured_events") && data.featured_events ? (
        <FeaturedEvents section={data.featured_events} />
      ) : null}
      {isSectionVisible(data, "space_teaser") && data.space_teaser ? (
        <SpaceTeaser section={data.space_teaser} />
      ) : null}
      {isSectionVisible(data, "join_cta") && data.join_cta ? <JoinCta section={data.join_cta} /> : null}
    </main>
  );
}
