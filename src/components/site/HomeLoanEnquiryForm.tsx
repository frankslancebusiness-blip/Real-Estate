import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitHomeLoanApi } from "@/lib/api";
import {
  employmentTypeOptions,
  homeLoanApplicationSchema,
  loanTypeOptions,
} from "@/lib/home-loan";
import type { Property } from "@/lib/properties";
import { WhatsAppButton } from "./WhatsAppButton";

const fieldClass =
  "mt-2 h-12 rounded-none border-input bg-background px-4 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring";
const selectClass =
  "mt-2 h-12 w-full rounded-none border border-input bg-background px-4 text-sm text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden";

export function HomeLoanEnquiryForm({
  properties,
  defaultPropertyLabel,
  defaultLoanCr,
}: {
  properties: readonly Property[];
  defaultPropertyLabel?: string;
  defaultLoanCr?: number;
}) {
  const firstLabel = properties[0]
    ? `${properties[0].title} — ${properties[0].location} (${properties[0].price})`
    : "Custom Property / Land Budget";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [employmentType, setEmploymentType] =
    useState<(typeof employmentTypeOptions)[number]>("Salaried");
  const [loanType, setLoanType] = useState<(typeof loanTypeOptions)[number]>("Bank Loan");
  const [propertyReference, setPropertyReference] = useState(defaultPropertyLabel ?? firstLabel);
  const [loanAmountCr, setLoanAmountCr] = useState(String(defaultLoanCr ?? 2));
  const [tenureYears, setTenureYears] = useState("20");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (defaultPropertyLabel) setPropertyReference(defaultPropertyLabel);
  }, [defaultPropertyLabel]);

  useEffect(() => {
    if (defaultLoanCr !== undefined && Number.isFinite(defaultLoanCr) && defaultLoanCr > 0) {
      setLoanAmountCr(String(defaultLoanCr));
    }
  }, [defaultLoanCr]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const nameId = useId();
  const phoneId = useId();
  const emailId = useId();
  const empId = useId();
  const loanTypeId = useId();
  const propId = useId();
  const amountId = useId();
  const tenureId = useId();
  const messageId = useId();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsed = homeLoanApplicationSchema.safeParse({
      fullName,
      phone,
      email,
      employmentType,
      loanType,
      propertyReference,
      loanAmountCr: Number(loanAmountCr),
      tenureYears: Number(tenureYears),
      message,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the entered details.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitHomeLoanApi(parsed.data);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSubmitted(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Could not submit your home loan application enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="border border-blue-light/30 bg-card p-8 text-card-foreground shadow-elegant sm:p-12"
      >
        <CheckCircle2 className="size-10 text-gold-deep" strokeWidth={1.25} />
        <h3 className="mt-6 text-4xl">Home loan enquiry received.</h3>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Our financing desk has received your home loan application details and will contact you
          with bank rate options and eligibility steps.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button type="button" variant="ink" size="xl" onClick={() => setSubmitted(false)}>
            Submit another application
          </Button>
          <WhatsAppButton />
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(e);
      }}
      className="border border-blue-light/30 border-t-4 border-t-gold bg-card p-7 text-card-foreground shadow-elegant sm:p-10"
    >
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor={nameId} className="eyebrow text-[0.65rem] text-foreground">
              Full name *
            </Label>
            <Input
              id={nameId}
              name="fullName"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor={phoneId} className="eyebrow text-[0.65rem] text-foreground">
              Phone number *
            </Label>
            <Input
              id={phoneId}
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor={emailId} className="eyebrow text-[0.65rem] text-foreground">
              Email address *
            </Label>
            <Input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor={empId} className="eyebrow text-[0.65rem] text-foreground">
              Employment type *
            </Label>
            <select
              id={empId}
              name="employmentType"
              value={employmentType}
              onChange={(e) => {
                const match = employmentTypeOptions.find((opt) => opt === e.target.value);
                if (match) setEmploymentType(match);
              }}
              className={selectClass}
            >
              {employmentTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor={propId} className="eyebrow text-[0.65rem] text-foreground">
              Property / land for loan *
            </Label>
            <select
              id={propId}
              name="propertyReference"
              value={propertyReference}
              onChange={(e) => setPropertyReference(e.target.value)}
              className={selectClass}
            >
              {properties.map((p) => {
                const label = `${p.title} — ${p.location} (${p.price})`;
                return (
                  <option key={p.slug} value={label}>
                    {label}
                  </option>
                );
              })}
              <option value="Custom Property / Land Budget">Custom Property / Land Budget</option>
            </select>
          </div>
          <div>
            <Label htmlFor={loanTypeId} className="eyebrow text-[0.65rem] text-foreground">
              Loan type (Bank / Pvt) *
            </Label>
            <select
              id={loanTypeId}
              name="loanType"
              value={loanType}
              onChange={(e) => {
                const match = loanTypeOptions.find((opt) => opt === e.target.value);
                if (match) setLoanType(match);
              }}
              className={selectClass}
            >
              {loanTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor={amountId} className="eyebrow text-[0.65rem] text-foreground">
              Required loan amount (₹ Crores) *
            </Label>
            <Input
              id={amountId}
              name="loanAmountCr"
              type="number"
              min="0.1"
              max="500"
              step="0.05"
              required
              value={loanAmountCr}
              onChange={(e) => setLoanAmountCr(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor={tenureId} className="eyebrow text-[0.65rem] text-foreground">
              Preferred tenure (Years) *
            </Label>
            <Input
              id={tenureId}
              name="tenureYears"
              type="number"
              min="1"
              max="30"
              step="1"
              required
              value={tenureYears}
              onChange={(e) => setTenureYears(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <Label htmlFor={messageId} className="eyebrow text-[0.65rem] text-foreground">
            Additional details (preferred bank, existing loans, timeline)
          </Label>
          <Textarea
            id={messageId}
            name="message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your preferred bank, timeline, or any questions for our loan advisor..."
            className="mt-2 min-h-24 resize-y rounded-none border-input bg-background px-4 py-3 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <Button type="submit" variant="ink" size="xl" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Submitting Application...
            </>
          ) : (
            "Submit Home Loan Enquiry"
          )}
        </Button>
      </div>
    </form>
  );
}
