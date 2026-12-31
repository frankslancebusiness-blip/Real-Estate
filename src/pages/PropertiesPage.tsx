import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import villa from "@/assets/villa.jpg";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { PropertyExplorer } from "@/components/site/PropertyExplorer";
import { fetchPublicProperties } from "@/lib/api";
import {
  categories,
  MAX_AMOUNT_CR,
  MIN_AMOUNT_CR,
  properties as fallbackProperties,
  type CategorySlug,
} from "@/lib/properties";
import { usePageMeta } from "@/lib/seo";

function parseCategory(value: string | null): CategorySlug | undefined {
  return categories.find((c) => c.slug === value)?.slug;
}

function parseAmount(value: string | null): number | undefined {
  if (!value || value.trim() === "") return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

export function PropertiesPage() {
  usePageMeta(
    "Properties",
    "Luxury villas, apartments, commercial buildings, independent houses and plots for sale in Bengaluru, each verified by Aurelle Estates.",
  );

  const [publicProperties, setPublicProperties] = useState(fallbackProperties);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    void fetchPublicProperties().then(setPublicProperties);
  }, []);

  const category = parseCategory(searchParams.get("category"));
  const minAmount = parseAmount(searchParams.get("minAmount"));
  const maxAmount = parseAmount(searchParams.get("maxAmount"));
  const hasInitialFilters = Boolean(category || minAmount !== undefined || maxAmount !== undefined);

  function handleCategoryChange(nextCategory: CategorySlug | undefined) {
    const next = new URLSearchParams(searchParams);
    if (nextCategory) next.set("category", nextCategory);
    else next.delete("category");
    setSearchParams(next, { replace: true });
  }

  function handleAmountChange(nextMin: number, nextMax: number) {
    const next = new URLSearchParams(searchParams);
    if (nextMin > MIN_AMOUNT_CR) next.set("minAmount", String(nextMin));
    else next.delete("minAmount");
    if (nextMax < MAX_AMOUNT_CR) next.set("maxAmount", String(nextMax));
    else next.delete("maxAmount");
    setSearchParams(next, { replace: true });
  }

  return (
    <>
      <PageHero
        eyebrow="Properties"
        title="Homes and addresses worth the search"
        intro="Every listing has been inspected and its paperwork verified by our advisors."
        image={villa}
      />

      <section className="border-b border-ice-deep bg-ice py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <PropertyExplorer
            items={publicProperties}
            category={category}
            minAmountCr={minAmount}
            maxAmountCr={maxAmount}
            onCategoryChange={handleCategoryChange}
            onAmountChange={handleAmountChange}
            defaultFilterOpen={hasInitialFilters}
          />
        </div>
      </section>

      <CtaBand
        title="Looking for something that is not listed?"
        text="Many of our properties are offered privately. Share your brief and we will search on your behalf."
      />
    </>
  );
}
