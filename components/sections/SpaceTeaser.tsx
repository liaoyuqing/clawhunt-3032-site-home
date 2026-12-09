import { ResponsiveImage } from "@/components/ResponsiveImage";
import { spaceHref } from "@/lib/links";
import type { SpaceTeaserSection } from "@/lib/types";

export function SpaceTeaser({ section }: { section: SpaceTeaserSection }) {
  return (
    <section className="spaces" data-testid="section-space_teaser" id="space-teaser" aria-labelledby="spaces-title">
      <div className="shell">
        <header className="section__head">
          <h2 id="spaces-title" className="section__title">
            {section.title}
          </h2>
          <p className="section__subtitle">{section.subtitle}</p>
        </header>
        <ul className="space-grid">
          {section.spaces.map((space) => (
            <li key={space.slug} className="space" data-testid="space-card">
              <a className="space__link" href={spaceHref(space.slug)} data-testid={`space-link-${space.slug}`}>
                {space.image ? (
                  <div className="space__media">
                    <ResponsiveImage asset={space.image} sizes="(max-width: 768px) 100vw, 400px" className="space__image" />
                  </div>
                ) : null}
                <div className="space__body">
                  <h3 className="space__title">{space.name}</h3>
                  <p className="space__summary">{space.summary}</p>
                  <p className="space__meta">
                    {space.area_sqm} m² · 可容纳 {space.capacity} 人
                  </p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
