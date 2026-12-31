import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Calculator,
  Handshake,
  Home,
  KeyRound,
  LineChart,
  MessagesSquare,
  ScrollText,
  Tag,
  UserRoundCheck,
} from "lucide-react";
import apartmentImg from "@/assets/apartment.jpg";
import commercialImg from "@/assets/commercial.jpg";
import houseImg from "@/assets/house.jpg";
import penthouseImg from "@/assets/penthouse.jpg";
import plotImg from "@/assets/plot.jpg";
import villaImg from "@/assets/villa.jpg";
import { categories, properties } from "@/lib/properties";
import { Reveal } from "./Reveal";

export const services = [
  {
    Icon: Home,
    title: "Property Buying Assistance",
    text: "We shortlist verified homes that fit your brief, arrange private viewings and negotiate the price on your behalf.",
  },
  {
    Icon: Tag,
    title: "Property Selling",
    text: "Accurate pricing, professional photography and a qualified buyer network so your property sells on the right terms.",
  },
  {
    Icon: KeyRound,
    title: "Rental Services",
    text: "Tenant screening, lease drafting and handover for owners, and a curated set of homes for those looking to rent.",
  },
  {
    Icon: LineChart,
    title: "Property Investment Consulting",
    text: "Yield analysis, micro-market research and portfolio advice for investors building long-term value in property.",
  },
  {
    Icon: MessagesSquare,
    title: "Real Estate Consultation",
    text: "One-to-one guidance on location, timing, financing and paperwork before you commit to a decision.",
  },
  {
    Icon: Calculator,
    title: "Property Valuation",
    text: "A clear, evidence-based market value drawn from recent transactions and on-site assessment.",
  },
];

export function ServicesGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {services.map(({ Icon, title, text }, i) => (
        <Reveal key={title} delay={(i % 3) * 0.08} className="h-full">
          <div className="group relative h-full border border-ice-deep border-t-3 border-t-ink-soft bg-card p-5 transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ink-foreground sm:p-6">
            <Icon className="size-6 text-ink-soft transition-colors duration-300 group-hover:text-blue-light" strokeWidth={1.35} />
            <h3 className="mt-4 text-xl leading-snug">{title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground transition-colors duration-300 group-hover:text-ink-muted">
              {text}
            </p>
            <span className="font-num absolute top-5 right-6 text-base text-ink-soft/75 group-hover:text-blue-light">
              0{i + 1}
            </span>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export const reasons = [
  {
    Icon: Award,
    title: "Professional expertise",
    text: "Fourteen years advising buyers, sellers and investors across Bengaluru's prime neighbourhoods.",
  },
  {
    Icon: ScrollText,
    title: "Transparent transactions",
    text: "Clear pricing, documented offers and no hidden charges at any stage of the deal.",
  },
  {
    Icon: BadgeCheck,
    title: "Verified property options",
    text: "Titles, approvals and ownership are checked before a property is ever shown to you.",
  },
  {
    Icon: UserRoundCheck,
    title: "Personalised consultation",
    text: "One dedicated advisor who learns your brief and stays with you throughout.",
  },
  {
    Icon: Handshake,
    title: "End-to-end assistance",
    text: "From the first viewing to loan support, legal paperwork and registration day.",
  },
];

export function WhyChooseUs() {
  return (
    <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
      {reasons.map(({ Icon, title, text }, i) => (
        <li key={title}>
          <Reveal delay={i * 0.07}>
            <Icon className="size-7 text-gold" strokeWidth={1.25} />
            <h3 className="mt-6 text-2xl leading-tight">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{text}</p>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

const categoryImages: Record<string, string> = {
  "luxury-villas": villaImg,
  "residential-apartments": apartmentImg,
  "commercial-properties": commercialImg,
  "independent-houses": houseImg,
  "residential-plots": plotImg,
  "investment-properties": penthouseImg,
};

export function CategoriesGrid({ tone = "light" }: { tone?: "light" | "dark" } = {}) {
  const isDark = tone === "dark";
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((c, i) => {
        const image = categoryImages[c.slug] ?? houseImg;
        const count = properties.filter((p) => p.categories.includes(c.slug)).length;
        return (
          <li key={c.slug}>
            <Reveal delay={(i % 3) * 0.08}>
              <Link
                to={`/properties?category=${encodeURIComponent(c.slug)}`}
                className={`group block h-full overflow-hidden border transition-all duration-500 hover:-translate-y-1 hover:shadow-elegant ${
                  isDark
                    ? "border-blue-light/25 bg-ink-soft text-ink-foreground hover:border-blue-light"
                    : "border-ice-deep bg-card hover:border-ink"
                }`}
              >
                <div className="relative aspect-16/10 overflow-hidden bg-ink">
                  <img
                    src={image}
                    alt={c.name}
                    width={640}
                    height={400}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-start justify-between gap-4 p-6">
                  <div className="min-w-0">
                    <h3 className="text-2xl leading-tight">{c.name}</h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        isDark ? "text-ink-muted" : "text-muted-foreground"
                      }`}
                    >
                      {c.blurb}
                    </p>
                    <p
                      className={`eyebrow font-num mt-4 text-[0.62rem] ${
                        isDark ? "text-blue-light" : "text-ink-soft"
                      }`}
                    >
                      {count} {count === 1 ? "listing" : "listings"}
                    </p>
                  </div>
                  <ArrowUpRight
                    className={`mt-1 size-5 shrink-0 transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 ${
                      isDark
                        ? "text-blue-light group-hover:text-gold"
                        : "text-ink-soft group-hover:text-gold-deep"
                    }`}
                  />
                </div>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
