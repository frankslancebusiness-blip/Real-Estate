import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { categories } from "@/lib/properties";
import { buySellLinks, legalLinks, navLinks, site } from "@/lib/site";
import { Logo } from "./Logo";
import { ProtectedPhone } from "./ProtectedPhone";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  const seen = new Set<string>();
  const exploreLinks = [...navLinks.slice(0, 2), ...buySellLinks, ...navLinks.slice(2)].filter(
    (item) => {
      if (seen.has(item.to)) return false;
      seen.add(item.to);
      return true;
    },
  );

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.3fr]">
        <div>
          <Logo />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-muted">
            A Bengaluru real estate advisory for people who want the right property, verified and
            negotiated with care, from first viewing to registration.
          </p>
          <div className="mt-8">
            <SocialLinks />
          </div>
        </div>

        <nav aria-label="Footer">
          <h2 className="eyebrow text-gold">Explore</h2>
          <ul className="mt-6 space-y-3 text-sm text-ink-muted">
            {exploreLinks.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Property categories">
          <h2 className="eyebrow text-gold">Properties</h2>
          <ul className="mt-6 space-y-3 text-sm text-ink-muted">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  to={`/properties?category=${encodeURIComponent(c.slug)}`}
                  className="transition-colors hover:text-gold"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="eyebrow mt-10 text-gold">Legal</h2>
          <ul className="mt-4 space-y-3 text-sm text-ink-muted">
            {legalLinks.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow text-gold">Contact</h2>
          <ul className="mt-6 space-y-4 text-sm text-ink-muted">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
              <span>
                {site.addressLines[0]}
                <br />
                {site.addressLines[1]}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
              <ProtectedPhone tone="dark" className="transition-colors hover:text-gold" />
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
              <a href={`mailto:${site.email}`} className="break-all transition-colors hover:text-gold">
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-num">
            © {site.copyrightYear} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalLinks.map((item) => (
              <Link key={item.to} to={item.to} className="transition-colors hover:text-gold">
                {item.label}
              </Link>
            ))}
            <span className="hidden text-ink-foreground/25 sm:inline" aria-hidden="true">
              |
            </span>
            <span>{site.tagline}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
