import { ResponsiveImage } from "@/components/ResponsiveImage";
import { eventHref } from "@/lib/links";
import type { FeaturedEventsSection } from "@/lib/types";

const FORMAT_LABEL: Record<string, string> = { offline: "线下", online: "线上", hybrid: "线上线下" };

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Shanghai",
});

export function FeaturedEvents({ section }: { section: FeaturedEventsSection }) {
  return (
    <section className="events" data-testid="section-featured_events" id="featured-events" aria-labelledby="events-title">
      <div className="shell">
        <header className="section__head">
          <h2 id="events-title" className="section__title">
            {section.title}
          </h2>
          <p className="section__subtitle">{section.subtitle}</p>
        </header>
        <ul className="card-grid">
          {section.events.map((event) => (
            <li key={event.id} className="card" data-testid="event-card">
              <a className="card__link" href={eventHref(event.id)} data-testid={`event-link-${event.id}`}>
                {event.cover ? (
                  <div className="card__media">
                    <ResponsiveImage asset={event.cover} sizes="(max-width: 768px) 100vw, 380px" className="card__image" />
                  </div>
                ) : null}
                <div className="card__body">
                  <p className="card__meta">
                    <time dateTime={event.starts_at}>{dateFormatter.format(new Date(event.starts_at))}</time>
                    <span className="card__dot" aria-hidden="true">
                      ·
                    </span>
                    <span>{FORMAT_LABEL[event.format] ?? event.format}</span>
                  </p>
                  <h3 className="card__title">{event.title}</h3>
                  <p className="card__summary">{event.summary}</p>
                  <p className="card__foot">
                    <span className="tag">{event.location}</span>
                    <span className="card__seats">余位 {event.seats_left}</span>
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
