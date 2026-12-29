import { Eye, EyeOff, ShieldCheck, TriangleAlert } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { adminLoginSchema } from "../types";

type Props = {
  usingDefaultCredentials: boolean;
  onSuccess: () => void;
};

function isApiOutcome(value: unknown): value is { ok?: boolean; error?: string } {
  return Boolean(value && typeof value === "object");
}

export function AdminLoginScreen({ usingDefaultCredentials, onSuccess }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const emailId = useId();
  const passwordId = useId();

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginError(null);
    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setLoginError(parsed.error.issues[0]?.message ?? "Please check your credentials.");
      return;
    }

    setLoginBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const raw: unknown = await res.json();
      const data = isApiOutcome(raw) ? raw : {};
      if (!res.ok || !data.ok) {
        setLoginError(data.error ?? "Invalid credentials.");
        return;
      }
      setPassword("");
      onSuccess();
    } catch {
      setLoginError("Unable to reach server.");
    } finally {
      setLoginBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-ink-foreground/10 bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded bg-ink-soft font-display text-xl text-gold">
              A
            </span>
            <div>
              <p className="font-display text-xl tracking-[0.16em] uppercase">Aurelle Estates</p>
              <p className="eyebrow text-[0.55rem] text-gold">Admin Website</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl items-start gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="eyebrow text-gold-deep">Admin portal</p>
          <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">
            Manage land listings &amp; customer approvals
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Sign in to upload land photos, publish new properties directly to the main website,
            and approve or reject customer land submissions.
          </p>

          {usingDefaultCredentials ? (
            <div className="mt-8 border border-border bg-sand p-5 text-xs text-muted-foreground">
              <p className="eyebrow text-[0.6rem] text-gold-deep">Local admin credentials</p>
              <p className="mt-2">
                Email: <strong className="text-foreground">admin@aurelleestates.com</strong>
                <br />
                Password: <strong className="text-foreground">AurelleAdmin2026!</strong>
              </p>
            </div>
          ) : null}
        </div>

        <form
          onSubmit={(e) => {
            void handleLogin(e);
          }}
          className="border border-border bg-card p-7 shadow-elegant sm:p-10"
        >
          <div className="flex items-center gap-2 text-gold-deep">
            <ShieldCheck className="size-5" aria-hidden="true" />
            <span className="eyebrow text-[0.65rem]">Administrator Sign In</span>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor={emailId} className="eyebrow block text-[0.65rem] text-foreground">
                Admin email *
              </label>
              <input
                id={emailId}
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 h-12 w-full border border-input bg-background px-4 text-sm focus-visible:outline-2 focus-visible:outline-ring"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={passwordId} className="eyebrow text-[0.65rem] text-foreground">
                  Password *
                </label>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-controls={passwordId}
                  onClick={() => setShowPassword((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-gold-deep hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="size-3.5" aria-hidden="true" />
                  )}
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id={passwordId}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 h-12 w-full border border-input bg-background px-4 text-sm focus-visible:outline-2 focus-visible:outline-ring"
              />
            </div>

            {loginError ? (
              <div
                role="alert"
                className="flex items-start gap-2 border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loginBusy}
              className="eyebrow inline-flex h-13 cursor-pointer items-center justify-center bg-ink px-8 text-[0.72rem] text-ink-foreground transition-colors hover:bg-ink-soft disabled:opacity-50"
            >
              {loginBusy ? "Signing in..." : "Sign In to Admin"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
