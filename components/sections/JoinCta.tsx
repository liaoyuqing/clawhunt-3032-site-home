import type { JoinCtaSection } from "@/lib/types";

export function JoinCta({ section }: { section: JoinCtaSection }) {
  return (
    <section className="join" data-testid="section-join_cta" id="join" aria-labelledby="join-title">
      <div className="shell join__inner">
        <div className="join__copy">
          <h2 id="join-title" className="join__title">
            {section.title}
          </h2>
          <p className="join__body">{section.body}</p>
          <p className="join__note">{section.note}</p>
        </div>
        <a className="btn btn--primary btn--lg" href={section.cta.href} data-testid="join-link">
          {section.cta.label}
        </a>
      </div>
    </section>
  );
}
