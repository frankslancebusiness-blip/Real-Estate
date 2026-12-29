import { Link } from "react-router-dom";
import { KeyRound, Loader2, Lock, TriangleAlert, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginCustomerApi, registerCustomerApi } from "@/lib/api";
import { customerLoginSchema, customerRegisterSchema } from "@/lib/land-portal";
import { site } from "@/lib/site";
import { PasswordField } from "./PasswordField";

export type IntendedContactAction = "phone" | "contact" | "whatsapp" | "visit";

type Props = {
  open: boolean;
  propertyTitle?: string | undefined;
  intendedAction: IntendedContactAction;
  onClose: () => void;
  onAuthenticated: (action: IntendedContactAction) => Promise<void> | void;
};

const fieldCls =
  "mt-1.5 h-11 rounded-none border-input bg-background px-3.5 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring";

export function UnlockContactModal({
  open,
  propertyTitle,
  intendedAction,
  onClose,
  onAuthenticated,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const titleId = useId();
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onBackdropClick = (e: MouseEvent) => {
      if (e.target === dialog) onClose();
    };
    dialog.addEventListener("click", onBackdropClick);
    return () => dialog.removeEventListener("click", onBackdropClick);
  }, [onClose]);

  async function handleGoogleSignIn() {
    setError(null);
    setInfoMessage(null);
    const hasPublicSupabase =
      typeof window !== "undefined" &&
      Boolean(import.meta.env["VITE_SUPABASE_URL"]) &&
      Boolean(import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);

    if (!hasPublicSupabase) {
      setInfoMessage(
        "Google sign-in requires Supabase Auth configuration. Please sign in or create an account below using your email.",
      );
      return;
    }

    setGoogleLoading(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const current = new URL(window.location.href);
      current.searchParams.set("unlockAction", intendedAction);
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: current.toString() },
      });
      if (oauthErr) {
        setError(oauthErr.message);
      }
    } catch {
      setError("Could not start Google sign-in right now. Please sign in with email.");
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    if (mode === "forgot") {
      if (!email.trim() || !email.includes("@")) {
        setError("Please enter your registered email address.");
        return;
      }
      setLoading(true);
      try {
        const hasPublicSupabase =
          typeof window !== "undefined" &&
          Boolean(import.meta.env["VITE_SUPABASE_URL"]) &&
          Boolean(import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);
        if (hasPublicSupabase) {
          const { supabase } = await import("@/integrations/supabase/client");
          await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: window.location.href,
          });
        }
        setInfoMessage(
          `If an account exists for ${email.trim()}, password reset instructions have been sent—or contact ${site.email} for immediate assistance.`,
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === "login") {
      const parsed = customerLoginSchema.safeParse({ email, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Please enter valid login details.");
        return;
      }
      setLoading(true);
      try {
        const res = await loginCustomerApi(parsed.data);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        await onAuthenticated(intendedAction);
        onClose();
      } catch {
        setError("Sign-in failed. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    const parsed = customerRegisterSchema.safeParse({ fullName, email, phone, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      const res = await registerCustomerApi(parsed.data);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      await onAuthenticated(intendedAction);
      onClose();
    } catch {
      setError("Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] border border-gold/40 bg-card p-0 text-foreground shadow-elegant backdrop:bg-ink/70 backdrop:backdrop-blur-xs"
    >
      <div className="bg-ink px-6 py-5 text-ink-foreground">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center border border-gold/45 bg-ink-soft text-gold">
              <Lock className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id={titleId} className="font-display text-2xl font-bold text-ink-foreground">
                Unlock Property Contact Details
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Sign in to connect with our property team and get more information about{" "}
                {propertyTitle ? propertyTitle : "this property"}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-ink-muted transition-colors hover:text-ink-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {mode !== "forgot" ? (
          <>
            <button
              type="button"
              disabled={googleLoading}
              onClick={() => {
                void handleGoogleSignIn();
              }}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-gold-deep"
            >
              {googleLoading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              Continue with Google
            </button>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="eyebrow text-[0.62rem] text-muted-foreground">or with email</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="mb-4 grid grid-cols-2 border border-border bg-sand/50 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setInfoMessage(null);
                }}
                className={`eyebrow cursor-pointer py-2 text-[0.65rem] transition-colors ${
                  mode === "login" ? "bg-ink text-ink-foreground" : "text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                  setInfoMessage(null);
                }}
                className={`eyebrow cursor-pointer py-2 text-[0.65rem] transition-colors ${
                  mode === "register" ? "bg-ink text-ink-foreground" : "text-foreground"
                }`}
              >
                Create Account
              </button>
            </div>
          </>
        ) : null}

        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-3.5"
        >
          {mode === "register" ? (
            <>
              <div>
                <Label htmlFor={nameId} className="eyebrow text-[0.65rem] text-foreground">
                  Full Name *
                </Label>
                <Input
                  id={nameId}
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={fieldCls}
                />
              </div>
              <div>
                <Label htmlFor={phoneId} className="eyebrow text-[0.65rem] text-foreground">
                  Mobile Number *
                </Label>
                <Input
                  id={phoneId}
                  type="tel"
                  required
                  placeholder="+91 98450 12345"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={fieldCls}
                />
              </div>
            </>
          ) : null}

          <div>
            <Label htmlFor={emailId} className="eyebrow text-[0.65rem] text-foreground">
              Email Address *
            </Label>
            <Input
              id={emailId}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldCls}
            />
          </div>

          {mode !== "forgot" ? (
            <PasswordField
              label={mode === "login" ? "Password *" : "Create Password *"}
              name="password"
              value={password}
              onChange={setPassword}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          ) : null}

          {mode === "login" ? (
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setEmail("ravi@example.com");
                  setPassword("Customer123!");
                }}
                className="cursor-pointer font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
              >
                Use demo customer
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setError(null);
                  setInfoMessage(null);
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-muted-foreground hover:text-ink"
              >
                <KeyRound className="size-3" aria-hidden="true" />
                Forgot password?
              </button>
            </div>
          ) : null}

          {mode === "forgot" ? (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setInfoMessage(null);
              }}
              className="cursor-pointer text-xs font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
            >
              Back to Sign In
            </button>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          {infoMessage ? (
            <p className="border border-border bg-sand/70 p-3 text-xs leading-relaxed text-foreground">
              {infoMessage}
            </p>
          ) : null}

          <Button type="submit" disabled={loading} variant="gold" size="xl" className="w-full">
            {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {mode === "login"
              ? "Sign In & Unlock Contact"
              : mode === "register"
                ? "Create Account & Unlock"
                : "Send Reset Instructions"}
          </Button>
        </form>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
          By continuing, you agree that your contact request may be recorded with {site.name}, per our{" "}
          <Link
            to="/terms-and-conditions"
            onClick={onClose}
            className="font-semibold text-ink underline decoration-gold underline-offset-2"
          >
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link
            to="/privacy-policy"
            onClick={onClose}
            className="font-semibold text-ink underline decoration-gold underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </dialog>,
    document.body,
  );
}
