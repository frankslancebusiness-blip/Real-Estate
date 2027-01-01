import { ArrowRight, Loader2, Phone, ShieldCheck, TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginWithPhoneApi } from "@/lib/api";
import { customerPhoneLoginSchema } from "@/lib/land-portal";
import { site } from "@/lib/site";
import { useProtectedContact } from "./useProtectedContact";

const EXEMPT_ROUTES = new Set(["/terms-and-conditions", "/privacy-policy"]);

export function PhoneWelcomeModal() {
  const { pathname } = useLocation();
  const {
    customer,
    phoneGateChecked,
    phoneGateUnlocked,
    completePhoneGate,
    refreshContact,
  } = useProtectedContact();

  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const phoneId = useId();

  const shouldShow =
    phoneGateChecked && !phoneGateUnlocked && !EXEMPT_ROUTES.has(pathname);

  useEffect(() => {
    if (shouldShow) {
      inputRef.current?.focus();
    }
  }, [shouldShow]);

  useEffect(() => {
    if (!phone && customer?.phone) {
      setPhone(customer.phone);
    }
  }, [customer?.phone, phone]);

  useEffect(() => {
    if (!shouldShow || typeof document === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [shouldShow]);

  async function handleContinue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsed = customerPhoneLoginSchema.safeParse({ phone });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please enter a valid phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginWithPhoneApi({ phone: parsed.data.phone });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      await refreshContact();
      completePhoneGate();
    } catch {
      setError("Could not sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!shouldShow || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md border border-gold/45 bg-card text-card-foreground shadow-elegant">
        <div className="bg-ink px-6 py-6 text-ink-foreground sm:px-8">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center border border-gold/45 bg-ink-soft text-gold">
              <Phone className="size-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="eyebrow text-[0.65rem] text-gold">{site.name} · Welcome</p>
              <h2
                id={titleId}
                className="mt-1.5 font-display text-2xl leading-tight font-bold text-ink-foreground sm:text-3xl"
              >
                Sign in with your phone number
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                Enter your mobile number and click Continue to view all verified properties, pricing
                details, and advisor contacts.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            void handleContinue(e);
          }}
          className="space-y-4 p-6 sm:p-8"
        >
          <div>
            <Label htmlFor={phoneId} className="eyebrow text-[0.65rem] text-foreground">
              Mobile Number *
            </Label>
            <Input
              ref={inputRef}
              id={phoneId}
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="+91 98450 12345"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="font-num mt-2 h-12 rounded-none border-input bg-background px-4 text-base font-semibold shadow-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <Button type="submit" variant="gold" size="xl" disabled={submitting} className="w-full">
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Verifying...
              </>
            ) : (
              <>
                Continue <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
            <span>Quick mobile verification to unlock full property access.</span>
          </p>

          <p className="border-t border-border pt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link
              to="/terms-and-conditions"
              className="font-semibold text-ink underline decoration-gold underline-offset-2"
            >
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy-policy"
              className="font-semibold text-ink underline decoration-gold underline-offset-2"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </div>
    </div>,
    document.body,
  );
}
