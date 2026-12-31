import { Link } from "react-router-dom";
import { ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  categories,
  filterProperties,
  MAX_AMOUNT_CR,
  MIN_AMOUNT_CR,
  properties as defaultProperties,
  type CategorySlug,
  type Property,
} from "@/lib/properties";
import { rangeProgressStyle } from "@/lib/utils";
import { PropertyCard } from "./PropertyCard";
import { Reveal } from "./Reveal";

type Props = {
  items?: readonly Property[] | undefined;
  previewLimit?: number | undefined;
  category?: CategorySlug | undefined;
  minAmountCr?: number | undefined;
  maxAmountCr?: number | undefined;
  onCategoryChange?: (category: CategorySlug | undefined) => void;
  onAmountChange?: (minCr: number, maxCr: number) => void;
  defaultFilterOpen?: boolean;
};

const amountPresets = [
  { label: "Any", min: MIN_AMOUNT_CR, max: MAX_AMOUNT_CR },
  { label: "Under ₹5 Cr", min: 0, max: 5 },
  { label: "₹5 – ₹15 Cr", min: 5, max: 15 },
  { label: "₹15 Cr+", min: 15, max: MAX_AMOUNT_CR },
] as const;

export function PropertyExplorer({
  items = defaultProperties,
  previewLimit,
  category: controlledCategory,
  minAmountCr: controlledMin,
  maxAmountCr: controlledMax,
  onCategoryChange,
  onAmountChange,
  defaultFilterOpen = false,
}: Props) {
  const [localCategory, setLocalCategory] = useState<CategorySlug | undefined>(undefined);
  const [localMin, setLocalMin] = useState(MIN_AMOUNT_CR);
  const [localMax, setLocalMax] = useState(MAX_AMOUNT_CR);
  const [filterOpen, setFilterOpen] = useState(defaultFilterOpen);

  const panelId = useId();
  const minInputId = useId();
  const maxInputId = useId();
  const minRangeId = useId();
  const maxRangeId = useId();

  const category = onCategoryChange ? controlledCategory : localCategory;
  const minAmount = onAmountChange ? (controlledMin ?? MIN_AMOUNT_CR) : localMin;
  const maxAmount = onAmountChange ? (controlledMax ?? MAX_AMOUNT_CR) : localMax;

  function setCategory(next: CategorySlug | undefined) {
    if (onCategoryChange) onCategoryChange(next);
    else setLocalCategory(next);
  }

  function setAmounts(nextMin: number, nextMax: number) {
    const clampedMin = Math.max(MIN_AMOUNT_CR, Math.min(nextMin, MAX_AMOUNT_CR));
    const clampedMax = Math.max(clampedMin, Math.min(nextMax, MAX_AMOUNT_CR));
    if (onAmountChange) onAmountChange(clampedMin, clampedMax);
    else {
      setLocalMin(clampedMin);
      setLocalMax(clampedMax);
    }
  }

  function resetAll() {
    setCategory(undefined);
    setAmounts(MIN_AMOUNT_CR, MAX_AMOUNT_CR);
  }

  const hasAmountFilter = minAmount > MIN_AMOUNT_CR || maxAmount < MAX_AMOUNT_CR;
  const activeFilterCount = (category ? 1 : 0) + (hasAmountFilter ? 1 : 0);

  const filtered = filterProperties({
    category,
    minAmountCr: minAmount,
    maxAmountCr: maxAmount,
    items,
  });

  const visibleProperties =
    previewLimit !== undefined && activeFilterCount === 0
      ? filtered.slice(0, previewLimit)
      : filtered;
  const hasMoreToView =
    previewLimit !== undefined && items.length > visibleProperties.length;

  const gridCols = filterOpen ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant={filterOpen ? "ink" : "gold"}
            size="lg"
            aria-expanded={filterOpen}
            aria-controls={panelId}
            onClick={() => setFilterOpen((v) => !v)}
            className={`eyebrow h-11 rounded-none px-6 text-[0.76rem] font-extrabold tracking-[0.22em] shadow-sm transition-all ${
              filterOpen
                ? "border border-ink hover:bg-ink-soft"
                : "border border-gold-deep/60 hover:border-ink hover:bg-ink hover:text-ink-foreground"
            }`}
          >
            <SlidersHorizontal className="size-4" strokeWidth={2.25} />
            Filter
            {activeFilterCount > 0 ? (
              <span
                className={`ml-1 inline-flex size-5 items-center justify-center rounded-full text-[0.68rem] font-bold ${
                  filterOpen ? "bg-gold text-ink" : "bg-ink text-gold"
                }`}
              >
                {activeFilterCount}
              </span>
            ) : null}
          </Button>

          {activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={resetAll}
              className="eyebrow inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-[0.62rem] text-gold-deep transition-colors hover:text-foreground"
            >
              <X className="size-3.5" />
              Clear filters
            </button>
          ) : null}
        </div>

        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing <span className="font-num font-bold text-foreground">{visibleProperties.length}</span>{" "}
          of <span className="font-num font-bold text-foreground">{items.length}</span>{" "}
          {items.length === 1 ? "property" : "properties"}
        </p>
      </div>

      <div
        className={`mt-10 grid gap-10 ${filterOpen ? "lg:grid-cols-[19rem_minmax(0,1fr)]" : ""}`}
      >
        {filterOpen ? (
          <aside
            id={panelId}
            aria-label="Property filters"
            className="flex max-h-[min(34rem,72vh)] flex-col self-start overflow-hidden border border-border bg-card shadow-elegant lg:sticky lg:top-28 lg:max-h-[min(36rem,calc(100vh-8.5rem))]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-5">
              <h3 className="text-2xl">Filter properties</h3>
              <button
                type="button"
                aria-label="Close filter panel"
                onClick={() => setFilterOpen(false)}
                className="inline-flex size-8 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6 [scrollbar-color:var(--gold-deep)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
              <div>
              <p className="eyebrow text-[0.62rem] text-gold-deep">Amount (Min to Max)</p>
              <p className="font-num mt-2 text-2xl">
                ₹{minAmount} Cr — ₹{maxAmount} Cr
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <Label
                    htmlFor={minInputId}
                    className="eyebrow text-[0.58rem] text-muted-foreground"
                  >
                    Min (₹ Cr)
                  </Label>
                  <Input
                    id={minInputId}
                    type="number"
                    min={MIN_AMOUNT_CR}
                    max={maxAmount}
                    step={0.5}
                    value={minAmount}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) setAmounts(val, maxAmount);
                    }}
                    className="mt-1.5 h-10 rounded-none border-input bg-background px-3 text-sm shadow-none"
                  />
                </div>
                <div>
                  <Label
                    htmlFor={maxInputId}
                    className="eyebrow text-[0.58rem] text-muted-foreground"
                  >
                    Max (₹ Cr)
                  </Label>
                  <Input
                    id={maxInputId}
                    type="number"
                    min={minAmount}
                    max={MAX_AMOUNT_CR}
                    step={0.5}
                    value={maxAmount}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) setAmounts(minAmount, val);
                    }}
                    className="mt-1.5 h-10 rounded-none border-input bg-background px-3 text-sm shadow-none"
                  />
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <Label
                    htmlFor={minRangeId}
                    className="eyebrow text-[0.58rem] text-muted-foreground"
                  >
                    Minimum amount slider
                  </Label>
                  <input
                    id={minRangeId}
                    type="range"
                    min={MIN_AMOUNT_CR}
                    max={MAX_AMOUNT_CR}
                    step={0.5}
                    value={minAmount}
                    onChange={(e) => {
                      const nextMin = Number(e.target.value);
                      setAmounts(nextMin, Math.max(nextMin, maxAmount));
                    }}
                    aria-valuetext={`Minimum ₹${minAmount} Crore`}
                    style={rangeProgressStyle(minAmount, MIN_AMOUNT_CR, MAX_AMOUNT_CR)}
                    className="brand-range mt-1"
                  />
                </div>

                <div>
                  <Label
                    htmlFor={maxRangeId}
                    className="eyebrow text-[0.58rem] text-muted-foreground"
                  >
                    Maximum amount slider
                  </Label>
                  <input
                    id={maxRangeId}
                    type="range"
                    min={MIN_AMOUNT_CR}
                    max={MAX_AMOUNT_CR}
                    step={0.5}
                    value={maxAmount}
                    onChange={(e) => {
                      const nextMax = Number(e.target.value);
                      setAmounts(Math.min(minAmount, nextMax), nextMax);
                    }}
                    aria-valuetext={`Maximum ₹${maxAmount} Crore`}
                    style={rangeProgressStyle(maxAmount, MIN_AMOUNT_CR, MAX_AMOUNT_CR)}
                    className="brand-range mt-1"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {amountPresets.map((preset) => {
                  const selected = minAmount === preset.min && maxAmount === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setAmounts(preset.min, preset.max)}
                      className={`eyebrow cursor-pointer border px-2.5 py-1.5 text-[0.58rem] transition-colors ${
                        selected
                          ? "border-ink bg-ink text-ink-foreground"
                          : "border-border text-foreground hover:border-gold-deep hover:text-gold-deep"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 border-t border-border pt-6">
              <p className="eyebrow text-[0.62rem] text-gold-deep">Category</p>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setCategory(undefined)}
                  className={`cursor-pointer border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    !category
                      ? "border-ink bg-ink text-ink-foreground"
                      : "border-border bg-background text-foreground hover:border-gold-deep"
                  }`}
                >
                  All categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setCategory(c.slug)}
                    className={`cursor-pointer border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                      category === c.slug
                        ? "border-ink bg-ink text-ink-foreground"
                        : "border-border bg-background text-foreground hover:border-gold-deep"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            </div>
          </aside>
        ) : null}

        <div className="min-w-0">
          {visibleProperties.length > 0 ? (
            <>
              <ul className={`grid gap-8 ${gridCols}`}>
                {visibleProperties.map((p, i) => (
                  <li key={p.slug}>
                    <Reveal delay={(i % 3) * 0.08} className="h-full">
                      <PropertyCard property={p} />
                    </Reveal>
                  </li>
                ))}
              </ul>

              {hasMoreToView ? (
                <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
                  <p className="text-sm text-muted-foreground">
                    Showing <span className="font-num font-bold text-foreground">{visibleProperties.length}</span>{" "}
                    featured lands &amp; homes out of{" "}
                    <span className="font-num font-bold text-foreground">{items.length}</span>{" "}
                    available listings.
                  </p>
                  <Button asChild variant="ink" size="xl">
                    <Link to="/properties">
                      View All Lands &amp; Properties ({items.length}){" "}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="border border-border bg-card p-10 text-center">
              <h3 className="text-3xl">No properties match this range</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                Widen the minimum or maximum amount, or clear your category selection.
              </p>
              <Button type="button" variant="ink" size="xl" onClick={resetAll} className="mt-6">
                Reset filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
