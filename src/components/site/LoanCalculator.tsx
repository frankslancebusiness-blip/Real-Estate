import { useId, useState } from "react";
import { formatCrore, formatRupees, monthlyPayment, priceInRupees } from "@/lib/loan";
import { rangeProgressStyle } from "@/lib/utils";

export function LoanCalculator({
  price,
  propertyName,
  propertyLocation,
  showHeading = true,
}: {
  price: string;
  propertyName?: string | undefined;
  propertyLocation?: string | undefined;
  showHeading?: boolean | undefined;
}) {
  const total = priceInRupees(price);
  const downId = useId();
  const rateId = useId();
  const yearsId = useId();

  const [downPercent, setDownPercent] = useState(20);
  const [rate, setRate] = useState(8.75);
  const [years, setYears] = useState(20);

  if (!total) return null;

  const downAmount = Math.round((total * downPercent) / 100);
  const loanAmount = total - downAmount;
  const emi = monthlyPayment(loanAmount, rate, years);
  const totalRepay = emi * years * 12;
  const totalInterest = Math.max(0, totalRepay - loanAmount);

  const downValueText = `${downPercent}% · ${formatCrore(downAmount)}`;
  const rateValueText = `${rate}%`;
  const yearsValueText = `${years} ${years === 1 ? "year" : "years"}`;

  return (
    <section aria-labelledby={showHeading ? "loan-calculator-title" : undefined}>
      {showHeading ? (
        <>
          <h2 id="loan-calculator-title" className="text-4xl">
            Home loan calculator
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Move the sliders to see what this property could cost each month.
          </p>
        </>
      ) : null}

      <div
        className={`${showHeading ? "mt-8" : ""} overflow-hidden border border-border bg-card shadow-elegant`}
      >
        {propertyName ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-sand/70 px-6 py-4 sm:px-8">
            <div className="min-w-0">
              <p className="eyebrow text-[0.6rem] text-gold-deep">Calculating loan for</p>
              <p className="mt-1 truncate text-base font-bold text-ink">
                {propertyName}
                {propertyLocation ? (
                  <span className="font-normal text-muted-foreground"> · {propertyLocation}</span>
                ) : null}
              </p>
            </div>
            <div className="text-right">
              <p className="eyebrow text-[0.6rem] text-muted-foreground">Property Value</p>
              <p className="font-num mt-0.5 text-lg font-bold text-ink">{price}</p>
            </div>
          </div>
        ) : null}

        <div className="grid sm:grid-cols-2">
          <div className="space-y-7 p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <label htmlFor={downId} className="eyebrow text-[0.62rem] text-muted-foreground">
                  Down payment
                </label>
                <span className="font-num shrink-0 text-lg whitespace-nowrap">
                  {downValueText}
                </span>
              </div>
              <input
                id={downId}
                type="range"
                min={10}
                max={90}
                step={5}
                value={downPercent}
                onChange={(e) => setDownPercent(Number(e.target.value))}
                aria-valuetext={downValueText}
                style={rangeProgressStyle(downPercent, 10, 90)}
                className="brand-range mt-3"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <label htmlFor={rateId} className="eyebrow text-[0.62rem] text-muted-foreground">
                  Yearly interest
                </label>
                <span className="font-num shrink-0 text-lg whitespace-nowrap">
                  {rateValueText}
                </span>
              </div>
              <input
                id={rateId}
                type="range"
                min={6}
                max={14}
                step={0.05}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                aria-valuetext={rateValueText}
                style={rangeProgressStyle(rate, 6, 14)}
                className="brand-range mt-3"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <label htmlFor={yearsId} className="eyebrow text-[0.62rem] text-muted-foreground">
                  Loan period
                </label>
                <span className="font-num shrink-0 text-lg whitespace-nowrap">
                  {yearsValueText}
                </span>
              </div>
              <input
                id={yearsId}
                type="range"
                min={5}
                max={30}
                step={1}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                aria-valuetext={yearsValueText}
                style={rangeProgressStyle(years, 5, 30)}
                className="brand-range mt-3"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-8 bg-ink p-6 text-ink-foreground sm:p-8">
            <div aria-live="polite">
              <p className="eyebrow text-[0.62rem] text-gold">Estimated monthly payment</p>
              <p data-testid="loan-emi" className="font-num mt-4 text-4xl text-gold sm:text-5xl">
                {formatRupees(emi)}
              </p>
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-ink-foreground/15 pb-3">
                <dt className="text-ink-muted">Loan amount</dt>
                <dd className="font-num">{formatCrore(loanAmount)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-ink-foreground/15 pb-3">
                <dt className="text-ink-muted">Total interest</dt>
                <dd className="font-num">{formatCrore(totalInterest)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Total you repay</dt>
                <dd className="font-num">{formatCrore(totalRepay)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        An estimate only. Your bank decides the actual rate, fees and loan amount.
      </p>
    </section>
  );
}
