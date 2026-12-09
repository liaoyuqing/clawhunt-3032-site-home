/**
 * 官网首页数据契约（与 GET /api/site/home 对齐）。
 * 业务主键统一 UUID；金额以「分」存整数（本页无金额字段）。
 */
export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** 可选的多分辨率候选，供 ResponsiveImage 生成 srcSet。 */
  sources?: { src: string; width: number }[];
}

export interface CallToAction {
  label: string;
  href: string;
}

export interface HeroSection {
  eyebrow: string;
  title: string;
  subtitle: string;
  primary_cta: CallToAction;
  secondary_cta: CallToAction | null;
  image: ImageAsset;
}

export interface StatItem {
  key: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  note?: string;
}

export interface HighlightStatsSection {
  title: string;
  stats: StatItem[];
}

export interface EventCard {
  id: string;
  org_id: string;
  site_id: string;
  title: string;
  summary: string;
  starts_at: string;
  ends_at: string;
  location: string;
  format: "offline" | "online" | "hybrid";
  seats_left: number;
  tags: string[];
  cover: ImageAsset | null;
}

export interface FeaturedEventsSection {
  title: string;
  subtitle: string;
  events: EventCard[];
}

export interface SpaceCard {
  slug: string;
  org_id: string;
  site_id: string;
  name: string;
  summary: string;
  area_sqm: number;
  capacity: number;
  tags: string[];
  image: ImageAsset | null;
}

export interface SpaceTeaserSection {
  title: string;
  subtitle: string;
  spaces: SpaceCard[];
}

export interface JoinCtaSection {
  title: string;
  body: string;
  cta: CallToAction;
  note: string;
}

export interface SiteHome {
  generated_at: string;
  site: { org_id: string; site_id: string; name: string };
  hero: HeroSection | null;
  highlight_stats: HighlightStatsSection | null;
  featured_events: FeaturedEventsSection | null;
  space_teaser: SpaceTeaserSection | null;
  join_cta: JoinCtaSection | null;
  /** 后端降级名单：命中的区块一律不渲染。 */
  degraded: string[];
}

export type SectionKey = "hero" | "highlight_stats" | "featured_events" | "space_teaser" | "join_cta";

export const SECTION_ORDER: SectionKey[] = [
  "hero",
  "highlight_stats",
  "featured_events",
  "space_teaser",
  "join_cta",
];
