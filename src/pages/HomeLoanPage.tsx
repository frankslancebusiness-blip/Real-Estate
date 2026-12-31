import { ArrowDownRight, ArrowUpRight, Check, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import houseImg from "@/assets/house.jpg";
import { HomeLoanEnquiryForm } from "@/components/site/HomeLoanEnquiryForm";
import { LoanCalculator } from "@/components/site/LoanCalculator";
import { PageHero } from "@/components/site/PageHero";
import { ProtectedPhone } from "@/components/site/ProtectedPhone";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchPublicProperties } from "@/lib/api";
import { priceInRupees } from "@/lib/loan";
import { properties as fallbackProperties, type Property } from "@/lib/properties";
import { usePageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const loanHighlights = [
  "Compare EMI options across major private & public sector banks",
  "Pre-approval support before you make an offer on a property",
  "Single financing coordinator through sanction and disbursement",
];

const CUSTOM_BUDGET_KEY = "__custom__";
const CUSTOM_BUDGET_PRESETS = [1, 2.5, 5, 10] as const;

export function HomeLoanPage() {
  usePageMeta(
    "Home Loan & EMI Calculator",
    "Calculate your monthly home loan EMI across any listed property or land and submit a home loan application enquiry with Aurelle Estates.",
  );

  const [publicProperties, setPublicProperties] = useState<Property[]>(fallbackProperties);
  const [selectedKey, setSelectedKey] = useState<string>(fallbackProperties[0]?.slug ?? CUSTOM_BUDGET_KEY);
  const [customCrores, setCustomCrores] = useState(5);

  useEffect(() => {
    void fetchPublicProperties().then((items) => {
      setPublicProperties(items);
      if (items[0]) {
        setSelectedKey((prev) =>
          prev === CUSTOM_BUDGET_KEY || items.some((p) => p.slug === prev) ? prev : items[0]!.slug,
        );
      }
    });
  }, []);

  const selectId = useId();
  const budgetId = useId();

  const defaultProperty = publicProperties[0];
  const useCustom = selectedKey === CUSTOM_BUDGET_KEY || publicProperties.length === 0;
  const activeProperty = useCustom
    ? undefined
    : (publicProperties.find((p) => p.slug === selectedKey) ?? defaultProperty);

  const activePrice =
    useCustom || !activeProperty ? `₹${Math.max(0.25, customCrores)} Cr` : activeProperty.price;

  const activeTotalRupees = priceInRupees(activePrice) ?? 50_000_000;
  const defaultLoanCr = Number(((activeTotalRupees * 0.8) / 10_000_000).toFixed(2));
  const activeFormLabel =
    useCustom || !activeProperty
      ? "Custom Property / Land Budget"
      : `${activeProperty.title} — ${activeProperty.location} (${activeProperty.price})`;

  return (
    <>
      <PageHero
        eyebrow="Home loan"
        title="Calculate your EMI & apply for a home loan"
        intro="Select any verified property or land listing to estimate monthly repayments, then send a home loan application enquiry to our financing desk."
        image={houseImg}
      />

      <section className="border-b border-ice-deep bg-ice py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Step 1 · EMI calculator"
              title="Estimate your monthly payment"
              intro="Choose which verified property or land you want to calculate a loan for, or enter a custom budget."
            />
            <Button asChild variant="ink" size="lg" className="shrink-0 self-start lg:self-end">
              <a href="#apply">
                Apply for Loan <ArrowDownRight className="size-4" />
              </a>
            </Button>
          </div>

          <Reveal
            delay={0.08}
            className="mt-10 border border-ice-deep border-t-4 border-t-ink bg-card p-5 shadow-elegant sm:p-6"
          >
            <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor={selectId} className="eyebrow text-[0.62rem] text-gold-deep">
                    Which property is this loan for?
                  </Label>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedKey(
                        useCustom
                          ? (publicProperties[0]?.slug ?? CUSTOM_BUDGET_KEY)
                          : CUSTOM_BUDGET_KEY,
                      )
                    }
                    className="cursor-pointer text-xs font-bold text-gold-deep underline underline-offset-4 hover:text-ink"
                  >
                    {useCustom ? "Choose from listed properties" : "Or enter custom budget"}
                  </button>
                </div>
                <select
                  id={selectId}
                  value={selectedKey}
                  onChange={(e) => setSelectedKey(e.target.value)}
                  className="mt-2.5 h-12 w-full rounded-none border border-input bg-background px-4 text-sm font-medium text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden"
                >
                  {publicProperties.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title} — {p.price} ({p.location})
                    </option>
                  ))}
                  <option value={CUSTOM_BUDGET_KEY}>Custom property / land budget</option>
                </select>
              </div>

              {useCustom ? (
                <div className="space-y-3 border border-border bg-background p-4">
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="min-w-36 flex-1">
                      <Label htmlFor={budgetId} className="eyebrow text-[0.6rem] text-foreground">
                        Custom amount (₹ Crores)
                      </Label>
                      <Input
                        id={budgetId}
                        type="number"
                        min={0.25}
                        max={100}
                        step={0.25}
                        value={customCrores}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          if (Number.isFinite(next) && next > 0) setCustomCrores(next);
                        }}
                        className="font-num mt-1.5 h-10 rounded-none border-input bg-card px-3 text-sm shadow-none"
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {CUSTOM_BUDGET_PRESETS.map((cr) => (
                        <button
                          key={cr}
                          type="button"
                          onClick={() => setCustomCrores(cr)}
                          className={`font-num cursor-pointer border px-2.5 py-2 text-xs font-semibold transition-colors ${
                            customCrores === cr
                              ? "border-ink bg-ink text-ink-foreground"
                              : "border-border bg-card text-foreground hover:border-gold-deep"
                          }`}
                        >
                          ₹{cr} Cr
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : activeProperty ? (
                <div className="flex items-center gap-4 border border-border bg-background p-3.5">
                  <img
                    src={activeProperty.image}
                    alt={activeProperty.title}
                    width={112}
                    height={84}
                    className="h-20 w-24 shrink-0 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow text-[0.58rem] text-gold-deep">{activeProperty.type}</p>
                    <h3 className="mt-0.5 truncate text-lg leading-tight font-bold text-ink">
                      {activeProperty.title}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3 shrink-0 text-gold-deep" aria-hidden="true" />
                      <span className="truncate">{activeProperty.location}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-num text-sm font-bold text-ink">
                        {activeProperty.price} · {activeProperty.areaSqFt.toLocaleString("en-IN")} sq ft
                      </span>
                      <Link
                        to={`/properties/${activeProperty.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-gold-deep hover:text-ink"
                      >
                        View details <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <p className="eyebrow text-[0.58rem] text-muted-foreground">
                Quick switch featured properties
              </p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {publicProperties.slice(0, 4).map((p) => {
                  const selected = !useCustom && activeProperty?.slug === p.slug;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => setSelectedKey(p.slug)}
                      className={`cursor-pointer border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? "border-ink bg-ink text-ink-foreground"
                          : "border-ice-deep bg-ice/60 text-ink hover:border-ink"
                      }`}
                    >
                      <span className="block truncate text-xs font-bold">{p.title}</span>
                      <span
                        className={`font-num mt-0.5 block text-[0.7rem] font-semibold ${
                          selected ? "text-blue-light" : "text-ink-soft"
                        }`}
                      >
                        {p.price} · {p.type}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="mt-6">
            <LoanCalculator
              price={activePrice}
              propertyName={useCustom ? "Custom Property / Land Budget" : activeProperty?.title}
              propertyLocation={useCustom ? undefined : activeProperty?.location}
              showHeading={false}
            />
          </Reveal>
        </div>
      </section>

      <section id="apply" className="bg-ink py-20 text-ink-foreground sm:py-28">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading
              tone="dark"
              eyebrow="Step 2 · Loan application"
              title="Home loan application enquiry"
              intro="Ready to check your loan eligibility or lock in pre-approval? Send your details and our financing advisor will coordinate directly with partner banks."
            />

            <ul className="mt-8 space-y-3 text-sm text-ink-foreground">
              {loanHighlights.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-blue-light" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <ul className="mt-10 space-y-4 border-t border-blue-light/20 pt-8 text-sm">
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-blue-light" aria-hidden="true" />
                <ProtectedPhone tone="dark" />
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-blue-light" aria-hidden="true" />
                <a href={`mailto:${site.email}`} className="break-all text-ink-muted hover:text-gold">
                  {site.email}
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-blue-light" aria-hidden="true" />
                <span className="text-ink-muted">{site.hours}</span>
              </li>
            </ul>
          </div>

          <div>
            <HomeLoanEnquiryForm
              properties={publicProperties}
              defaultPropertyLabel={activeFormLabel}
              defaultLoanCr={defaultLoanCr}
            />
          </div>
        </div>
      </section>
    </>
  );
}
