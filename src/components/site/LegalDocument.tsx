import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { site } from "@/lib/site";
import { PageHero } from "./PageHero";

export type LegalBulletGroup = {
  heading?: string;
  intro?: string;
  bullets: readonly string[];
};

export type LegalContactItem = {
  label: string;
  value: string;
  href?: string;
};

export type LegalSection = {
  number: string;
  title: string;
  paragraphs?: readonly string[];
  groups?: readonly LegalBulletGroup[];
  closing?: readonly string[];
  contactDetails?: readonly LegalContactItem[];
};

type Props = {
  eyebrow: string;
  title: string;
  intro: string;
  lastUpdated: string;
  leadParagraphs: readonly string[];
  sections: readonly LegalSection[];
  companionLink: { to: "/terms-and-conditions" | "/privacy-policy"; label: string };
};

/** Shared structured layout for Terms & Conditions and Privacy Policy pages. */
export function LegalDocument({
  eyebrow,
  title,
  intro,
  lastUpdated,
  leadParagraphs,
  sections,
  companionLink,
}: Props) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} image={hero} />

      <section className="py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[270px_1fr] lg:items-start">
          <aside className="rounded-sm border border-border bg-card p-6 lg:sticky lg:top-28">
            <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-gold-deep uppercase">
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
              Last Updated
            </div>
            <p className="font-num mt-1.5 text-sm font-bold text-ink">{lastUpdated}</p>

            <nav aria-label={`${title} sections`} className="mt-6 border-t border-border pt-5">
              <p className="eyebrow text-muted-foreground">Contents</p>
              <ol className="mt-3 space-y-2 text-sm">
                {sections.map((section) => (
                  <li key={section.number}>
                    <a
                      href={`#section-${section.number}`}
                      className="flex items-baseline gap-2.5 text-muted-foreground transition-colors hover:text-ink"
                    >
                      <span className="font-num text-xs font-bold text-gold-deep">
                        {section.number.padStart(2, "0")}
                      </span>
                      <span className="font-medium">{section.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="mt-6 border-t border-border pt-5">
              <p className="text-xs font-medium text-muted-foreground">Related policy</p>
              <Link
                to={companionLink.to}
                className="mt-1.5 inline-block text-sm font-bold text-ink underline decoration-gold underline-offset-4 hover:text-gold-deep"
              >
                {companionLink.label}
              </Link>
            </div>
          </aside>

          <article className="rounded-sm border border-border bg-card p-6 sm:p-10 lg:p-12">
            <div className="border-b border-border pb-8">
              <p className="font-num text-xs font-bold tracking-[0.16em] text-gold-deep uppercase">
                Last Updated: {lastUpdated}
              </p>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-foreground">
                {leadParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="divide-y divide-border">
              {sections.map((section) => (
                <section
                  key={section.number}
                  id={`section-${section.number}`}
                  className="scroll-mt-28 py-8 first:pt-8 last:pb-0"
                >
                  <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    <span className="font-num mr-2.5 text-gold-deep">{section.number}.</span>
                    {section.title}
                  </h2>

                  {section.paragraphs?.length ? (
                    <div className="mt-4 space-y-3 text-sm leading-relaxed text-foreground sm:text-base">
                      {section.paragraphs.map((text) => (
                        <p key={text}>{text}</p>
                      ))}
                    </div>
                  ) : null}

                  {section.groups?.length ? (
                    <div className="mt-4 space-y-5">
                      {section.groups.map((group) => (
                        <div key={group.heading ?? group.intro ?? group.bullets[0]}>
                          {group.heading ? (
                            <h3 className="text-sm font-bold tracking-wide text-ink uppercase">
                              {group.heading}
                            </h3>
                          ) : null}
                          {group.intro ? (
                            <p className="mt-1.5 text-sm leading-relaxed text-foreground sm:text-base">
                              {group.intro}
                            </p>
                          ) : null}
                          <ul className="mt-2.5 space-y-2 pl-1 text-sm leading-relaxed text-foreground sm:text-base">
                            {group.bullets.map((bullet) => (
                              <li key={bullet} className="flex items-start gap-2.5">
                                <span
                                  className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-deep"
                                  aria-hidden="true"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {section.closing?.length ? (
                    <div className="mt-4 space-y-3 text-sm leading-relaxed text-foreground sm:text-base">
                      {section.closing.map((text) => (
                        <p key={text}>{text}</p>
                      ))}
                    </div>
                  ) : null}

                  {section.contactDetails?.length ? (
                    <dl className="mt-5 grid gap-3 rounded-sm border border-border bg-background p-5 sm:grid-cols-2">
                      {section.contactDetails.map((item) => (
                        <div key={item.label} className="space-y-1">
                          <dt className="text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
                            {item.label}
                          </dt>
                          <dd className="font-num text-sm font-semibold text-ink">
                            {item.href ? (
                              <a
                                href={item.href}
                                className="inline-flex items-center gap-1.5 underline decoration-gold/60 underline-offset-4 hover:text-gold-deep"
                              >
                                {item.label === "Email" ? (
                                  <Mail className="size-3.5 text-gold-deep" aria-hidden="true" />
                                ) : item.label === "Phone" ? (
                                  <Phone className="size-3.5 text-gold-deep" aria-hidden="true" />
                                ) : (
                                  <MapPin className="size-3.5 text-gold-deep" aria-hidden="true" />
                                )}
                                {item.value}
                              </a>
                            ) : (
                              item.value
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </section>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
              <span>
                {site.name} · {site.city}
              </span>
              <Link
                to="/contact"
                className="font-bold text-ink underline decoration-gold underline-offset-4 hover:text-gold-deep"
              >
                Need help? Contact our advisory team
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
