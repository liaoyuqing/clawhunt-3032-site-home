import { FeaturedEvents } from "@/components/sections/FeaturedEvents";
import { Hero } from "@/components/sections/Hero";
import { HighlightStats } from "@/components/sections/HighlightStats";
import { JoinCta } from "@/components/sections/JoinCta";
import { SpaceTeaser } from "@/components/sections/SpaceTeaser";
import { isSectionVisible } from "@/lib/sections";
import { getSiteHome } from "@/lib/site-data";

/** 构建时静态生成，600 秒增量再生（需求指定）。 */
export const revalidate = 600;
export const dynamic = "force-static";

export default async function HomePage() {
  const data = await getSiteHome();
  const eventsVisible = isSectionVisible(data, "featured_events");
  // 活动区块被隐藏时，hero 里指向 #featured-events 的次级 CTA 会变成死锚点，这里一并摘掉。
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
