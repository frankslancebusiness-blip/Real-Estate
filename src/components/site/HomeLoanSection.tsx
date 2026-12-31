import { Link } from "react-router-dom";
import { ArrowRight, Calculator, Check, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const highlights = [
  "Interactive EMI calculator for down payment, interest rate and tenure",
  "Direct home loan application enquiry with multi-bank assistance",
  "Pre-approval guidance coordinated alongside property verification",
];

export function HomeLoanSection() {
  return (
    <section id="home-loan" className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Home loan"
            title="Calculate your EMI & apply for financing"
            intro="Plan your monthly repayments before you shortlist, and submit a home loan application enquiry directly to our financing desk."
          />

          <ul className="mt-8 space-y-3 text-sm text-foreground">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <Button asChild variant="ink" size="xl">
              <Link to="/home-loan">
                Home Loan <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        <Reveal delay={0.1}>
          <Link
            to="/home-loan"
            className="group block border border-blue-light/30 bg-ink p-8 text-ink-foreground shadow-elegant transition-transform duration-500 hover:-translate-y-1 sm:p-12"
          >
            <p className="eyebrow text-[0.62rem] text-blue-light">EMI &amp; Loan Application</p>
            <h3 className="mt-4 text-3xl leading-tight sm:text-4xl">
              Open our dedicated Home Loan Calculator &amp; Enquiry Desk
            </h3>
            <div className="mt-8 grid gap-4 border-t border-blue-light/20 pt-8 sm:grid-cols-2">
              <div className="border border-blue-light/25 bg-ink-soft p-5">
                <Calculator className="size-6 text-blue-light" strokeWidth={1.35} aria-hidden="true" />
                <p className="mt-4 font-display text-2xl">EMI Calculator</p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Adjust down payment, bank rate and tenure from 5 to 30 years.
                </p>
              </div>
              <div className="border border-blue-light/25 bg-ink-soft p-5">
                <FileCheck2 className="size-6 text-blue-light" strokeWidth={1.35} aria-hidden="true" />
                <p className="mt-4 font-display text-2xl">Loan Enquiry</p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Apply for home loan assistance and pre-approval in one step.
                </p>
              </div>
            </div>
            <span className="eyebrow mt-8 inline-flex items-center gap-3 border-b border-blue-light pb-2 text-[0.65rem] text-blue-light transition-colors group-hover:border-gold group-hover:text-gold">
              Open Home Loan Page <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
