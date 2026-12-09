import { CountUp } from "@/components/CountUp";
import type { HighlightStatsSection } from "@/lib/types";

export function HighlightStats({ section }: { section: HighlightStatsSection }) {
  return (
    <section
      className="stats"
      data-testid="section-highlight_stats"
      aria-label={section.title}
      id="highlight-stats"
    >
      <div className="shell">
        <h2 className="section__title section__title--tight">{section.title}</h2>
        <dl className="stats__grid">
          {section.stats.map((stat) => (
            <div className="stats__item" key={stat.key} data-testid="stat-item">
              <dt className="stats__label">{stat.label}</dt>
              <dd className="stats__value">
                <span className="stats__number">
                  {stat.prefix ? <span className="stats__affix">{stat.prefix}</span> : null}
                  <CountUp value={stat.value} testId={`stat-value-${stat.key}`} />
                  {stat.suffix ? <span className="stats__affix">{stat.suffix}</span> : null}
                </span>
              </dd>
              {stat.note ? <dd className="stats__note">{stat.note}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
