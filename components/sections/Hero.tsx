import { ResponsiveImage } from "@/components/ResponsiveImage";
import type { HeroSection } from "@/lib/types";

export function Hero({ section }: { section: HeroSection }) {
  return (
    <section className="hero" data-testid="section-hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <ResponsiveImage
          asset={section.image}
          priority
          sizes="(max-width: 768px) 100vw, 1200px"
          className="hero__image"
        />
      </div>
      <div className="hero__inner shell">
        <p className="hero__eyebrow">{section.eyebrow}</p>
        <h1 id="hero-title" className="hero__title">
          {section.title}
        </h1>
        <p className="hero__subtitle">{section.subtitle}</p>
        <div className="hero__actions">
          <a className="btn btn--primary" href={section.primary_cta.href}>
            {section.primary_cta.label}
          </a>
          {section.secondary_cta ? (
            <a className="btn btn--ghost" href={section.secondary_cta.href}>
              {section.secondary_cta.label}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
