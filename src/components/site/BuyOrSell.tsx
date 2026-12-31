import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const modes = {
  buy: {
    eyebrow: "For buyers",
    title: "Looking to buy a verified property",
    text: "Browse our verified villas, plots, agricultural lands, apartments and commercial properties, or filter by price and type.",
    cta: "Buy Property — View Listings",
    to: "/properties" as const,
  },
  sell: {
    eyebrow: "For owners",
    title: "Have a property ready to sell",
    text: "Share your property's details and expected price, and our advisors will connect you directly with qualified buyers.",
    cta: "Buy & Sell — Start Selling",
    to: "/sell" as const,
  },
};

export function BuyOrSell() {
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const active = modes[mode];

  return (
    <section className="border-y border-ice-deep bg-ice py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Buy & Sell"
            title="Buying or selling, handled in one place"
            intro="Switch between buying and selling below to begin with one dedicated advisor."
          />

          <div
            role="tablist"
            aria-label="Choose buying or selling"
            className="mt-8 inline-flex border border-border bg-card p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "buy"}
              onClick={() => setMode("buy")}
              className={`eyebrow cursor-pointer px-5 py-3 text-[0.65rem] transition-colors ${
                mode === "buy"
                  ? "bg-ink text-ink-foreground"
                  : "text-foreground hover:text-gold-deep"
              }`}
            >
              Buy Property
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "sell"}
              onClick={() => setMode("sell")}
              className={`eyebrow cursor-pointer px-5 py-3 text-[0.65rem] transition-colors ${
                mode === "sell"
                  ? "bg-ink text-ink-foreground"
                  : "text-foreground hover:text-gold-deep"
              }`}
            >
              Sell Property
            </button>
          </div>
        </div>

        <Reveal>
          <div className="border border-ice-deep border-t-4 border-t-ink bg-card p-8 shadow-elegant sm:p-12">
            <p className="eyebrow inline-block border border-ice-deep bg-ice px-3 py-1 text-[0.65rem] text-ink-soft">
              {active.eyebrow}
            </p>
            <h3 className="mt-5 text-4xl leading-tight text-ink">{active.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{active.text}</p>
            <div className="mt-10">
              <Button asChild variant="ink" size="xl">
                <Link to={active.to}>
                  {active.cta} <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
