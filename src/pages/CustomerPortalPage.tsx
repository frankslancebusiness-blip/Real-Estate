import { CheckCircle2, Clock, ExternalLink, LogOut, TriangleAlert, XCircle } from "lucide-react";
import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import plotImg from "@/assets/plot.jpg";
import { LandSubmissionForm } from "@/components/site/LandSubmissionForm";
import { PageHero } from "@/components/site/PageHero";
import { PasswordField } from "@/components/site/PasswordField";
import { SectionHeading } from "@/components/site/SectionHeading";
import { useProtectedContact } from "@/components/site/useProtectedContact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  fetchCustomerPortalState,
  loginCustomerApi,
  logoutCustomerApi,
  registerCustomerApi,
  submitCustomerLandApi,
} from "@/lib/api";
import {
  customerLoginSchema,
  customerRegisterSchema,
  type CustomerAccount,
  type LandRecord,
  type LandStatus,
} from "@/lib/land-portal";
import { usePageMeta } from "@/lib/seo";

const fieldClass =
  "mt-2 h-12 rounded-none border-input bg-background px-4 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring";

function StatusBadge({ status }: { status: LandStatus }) {
  if (status === "approved") {
    return (
      <span className="eyebrow inline-flex items-center gap-1.5 border border-ink/25 bg-ink px-3 py-1.5 text-[0.68rem] text-gold">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        Approved &amp; Live
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="eyebrow inline-flex items-center gap-1.5 border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-[0.68rem] text-destructive">
        <XCircle className="size-3.5" aria-hidden="true" />
        Not Approved
      </span>
    );
  }
  return (
    <span className="eyebrow inline-flex items-center gap-1.5 border border-gold-deep/40 bg-sand px-3 py-1.5 text-[0.68rem] text-gold-deep">
      <Clock className="size-3.5" aria-hidden="true" />
      Pending Approval
    </span>
  );
}

function CustomerAuthPanel({ onAuthenticated }: { onAuthenticated: () => Promise<void> | void }) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (tab === "login") {
      const parsed = customerLoginSchema.safeParse({ email, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Please check your email and password.");
        return;
      }
      setLoading(true);
      try {
        const res = await loginCustomerApi(parsed.data);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        await onAuthenticated();
      } catch {
        setError("Could not sign in right now. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const parsed = customerRegisterSchema.safeParse({ fullName, email, phone, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check all fields.");
      return;
    }
    setLoading(true);
    try {
      const res = await registerCustomerApi(parsed.data);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      await onAuthenticated();
    } catch {
      setError("Could not create account right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Simple customer portal"
            title="Sign in and post your land in minutes"
            intro="Create a quick account or sign in to upload photos and details of your land. Once reviewed and approved by our admin team, it goes live on the website."
          />

          <ol className="mt-10 space-y-5 border-t border-border pt-8 text-sm">
            <li className="flex gap-4">
              <span className="font-display text-2xl text-gold-deep">01</span>
              <span>Sign in or create your customer account using your email and phone number.</span>
            </li>
            <li className="flex gap-4">
              <span className="font-display text-2xl text-gold-deep">02</span>
              <span>Upload your land photos, area, location, and expected price.</span>
            </li>
            <li className="flex gap-4">
              <span className="font-display text-2xl text-gold-deep">03</span>
              <span>Track approval status here — approved lands appear automatically in Properties.</span>
            </li>
          </ol>

          <div className="mt-8 border border-border bg-sand p-5 text-xs text-muted-foreground">
            <p className="eyebrow text-[0.65rem] text-gold-deep">Quick test login</p>
            <p className="mt-2">
              Email: <strong className="text-foreground">ravi@example.com</strong> · Password:{" "}
              <strong className="text-foreground">Customer123!</strong>
            </p>
          </div>
        </div>

        <div className="border border-border bg-card p-7 shadow-elegant sm:p-10">
          <div
            role="tablist"
            aria-label="Customer authentication"
            className="inline-flex border border-border bg-background p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "login"}
              onClick={() => {
                setTab("login");
                setError(null);
              }}
              className={`eyebrow cursor-pointer px-5 py-2.5 text-[0.65rem] transition-colors ${
                tab === "login" ? "bg-ink text-ink-foreground" : "text-foreground hover:text-gold-deep"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "register"}
              onClick={() => {
                setTab("register");
                setError(null);
              }}
              className={`eyebrow cursor-pointer px-5 py-2.5 text-[0.65rem] transition-colors ${
                tab === "register"
                  ? "bg-ink text-ink-foreground"
                  : "text-foreground hover:text-gold-deep"
              }`}
            >
              Create Account
            </button>
          </div>

          <form
            onSubmit={(e) => {
              void handleSubmit(e);
            }}
            className="mt-8 space-y-5"
          >
            {tab === "register" ? (
              <>
                <div>
                  <Label htmlFor={nameId} className="eyebrow text-[0.65rem] text-foreground">
                    Full name *
                  </Label>
                  <Input
                    id={nameId}
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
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
                    enterKeyHint="next"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={fieldClass}
                  />
                </div>
              </>
            ) : null}

            <div>
              <Label htmlFor={emailId} className="eyebrow text-[0.65rem] text-foreground">
                Email address *
              </Label>
              <Input
                id={emailId}
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
              />
            </div>

            <PasswordField
              name="password"
              value={password}
              onChange={setPassword}
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              minLength={tab === "register" ? 6 : undefined}
              helperText={tab === "register" ? "At least 6 characters." : undefined}
            />

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}

            <Button type="submit" variant="ink" size="xl" disabled={loading} className="w-full sm:w-auto">
              {loading ? "Please wait..." : tab === "login" ? "Sign In" : "Create Account"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}

function CustomerSubmissionCard({ land }: { land: LandRecord }) {
  const thumb = land.images[0];
  return (
    <article className="flex flex-col gap-4 border border-border bg-card p-5 sm:flex-row sm:items-start">
      {thumb ? (
        <img
          src={thumb}
          alt={land.title}
          className="aspect-4/3 w-full shrink-0 object-cover sm:w-36"
        />
      ) : null}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-2xl leading-tight">{land.title}</h3>
            <p className="font-num mt-1 text-xs text-muted-foreground">
              {land.location} · {land.areaSqFt.toLocaleString("en-IN")} sq ft · {land.price}
            </p>
          </div>
          <StatusBadge status={land.status} />
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{land.description}</p>

        {land.pattaDocument || land.approvalDocument ? (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {land.pattaDocument ? (
              <a
                href={land.pattaDocument.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border border-border bg-background px-2.5 py-1 font-medium text-ink hover:border-gold-deep"
              >
                Patta: {land.pattaDocument.name}
                <ExternalLink className="size-3 text-gold-deep" aria-hidden="true" />
              </a>
            ) : null}
            {land.approvalDocument ? (
              <a
                href={land.approvalDocument.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border border-border bg-background px-2.5 py-1 font-medium text-ink hover:border-gold-deep"
              >
                Approval: {land.approvalDocument.name}
                <ExternalLink className="size-3 text-gold-deep" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        ) : null}

        {land.adminNote ? (
          <p className="mt-3 border-l-2 border-gold-deep pl-3 text-xs text-foreground">
            Admin note: {land.adminNote}
          </p>
        ) : null}

        {land.status === "approved" ? (
          <Link
            to={`/properties/${land.slug}`}
            className="eyebrow mt-4 inline-flex items-center gap-1.5 text-[0.65rem] text-gold-deep hover:text-foreground"
          >
            View live listing <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export function CustomerPortalPage() {
  usePageMeta(
    "Customer Land Portal",
    "Sign in as a customer to post your land details and track approval status with Aurelle Estates.",
  );

  const { refreshContact, signOutCustomer } = useProtectedContact();
  const [customer, setCustomer] = useState<CustomerAccount | null>(null);
  const [lands, setLands] = useState<LandRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  const loadState = useCallback(async () => {
    try {
      const state = await fetchCustomerPortalState();
      setCustomer(state.customer);
      setLands(state.lands);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  async function refreshAll() {
    await Promise.all([loadState(), refreshContact()]);
  }

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logoutCustomerApi();
      await signOutCustomer();
      await loadState();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Customer portal"
        title="Post your land with Aurelle Estates"
        intro="A simple space for landowners to sign in, share land photos and details, and track listing approval."
        image={plotImg}
      />

      {loading ? (
        <div className="py-24 text-center text-sm text-muted-foreground">Loading customer portal...</div>
      ) : !customer ? (
        <CustomerAuthPanel onAuthenticated={refreshAll} />
      ) : (
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
              <div>
                <p className="eyebrow text-[0.65rem] text-gold-deep">Signed in as</p>
                <h2 className="mt-1 text-3xl">{customer.fullName}</h2>
                <p className="font-num text-sm text-muted-foreground">
                  {customer.email} · {customer.phone}
                </p>
              </div>
              <Button
                type="button"
                variant="outlineDark"
                size="lg"
                disabled={signingOut}
                onClick={() => {
                  void handleLogout();
                }}
                className="eyebrow rounded-none text-[0.68rem]"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign Out
              </Button>
            </div>

            <div className="mt-10 space-y-14">
              <div className="mx-auto max-w-4xl">
                <LandSubmissionForm
                  mode="customer"
                  onSubmitLand={(data) => submitCustomerLandApi(data)}
                  onSuccess={() => {
                    void refreshAll();
                  }}
                />
              </div>

              <div className="border-t border-border pt-12">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-3xl sm:text-4xl">My submitted lands</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Track whether your submission is pending review, approved, or needs updates.
                    </p>
                  </div>
                  <span className="eyebrow font-num border border-border bg-sand px-3 py-1.5 text-[0.65rem] text-ink">
                    {lands.length} {lands.length === 1 ? "Submission" : "Submissions"}
                  </span>
                </div>

                <div className="mt-6 grid gap-5 lg:grid-cols-2">
                  {lands.length > 0 ? (
                    lands.map((land) => <CustomerSubmissionCard key={land.id} land={land} />)
                  ) : (
                    <div className="border border-border bg-sand p-8 text-sm text-muted-foreground lg:col-span-2">
                      You have not posted any lands yet. Fill out the form above to submit your
                      first land listing.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
