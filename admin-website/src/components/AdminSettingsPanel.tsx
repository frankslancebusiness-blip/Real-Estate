import { CheckCircle2, Loader2, Save, TriangleAlert } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { adminSettingsSchema, type BusinessSettings } from "../types";

type Props = {
  settings: BusinessSettings;
  onSaved: () => void;
};

const inputCls =
  "mt-1.5 h-11 w-full border border-input bg-background px-3.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";

export function AdminSettingsPanel({ settings, onSaved }: Props) {
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [primaryPhone, setPrimaryPhone] = useState(settings.primaryPhone);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [email, setEmail] = useState(settings.email);
  const [contactPersonName, setContactPersonName] = useState(settings.contactPersonName);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);

  const nameId = useId();
  const phoneId = useId();
  const waId = useId();
  const emailId = useId();
  const personId = useId();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSavedOk(false);

    const parsed = adminSettingsSchema.safeParse({
      businessName,
      primaryPhone,
      whatsappNumber,
      email,
      contactPersonName,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check business settings fields.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        setError("Could not save settings.");
        return;
      }
      setSavedOk(true);
      onSaved();
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(e);
      }}
      className="max-w-3xl space-y-6 border border-border bg-card p-6 shadow-elegant sm:p-8"
    >
      <div>
        <p className="eyebrow text-[0.65rem] text-gold-deep">Protected Contact Configuration</p>
        <h2 className="mt-2 font-display text-3xl">Business Contact Settings</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          These numbers remain hidden from unauthenticated public visitors and are revealed only
          when a logged-in customer requests property contact details. Original property owners’
          personal numbers are never shared publicly.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={nameId} className="eyebrow block text-[0.65rem] text-foreground">
            Business Name *
          </label>
          <input
            id={nameId}
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor={personId} className="eyebrow block text-[0.65rem] text-foreground">
            Contact Person / Desk Name *
          </label>
          <input
            id={personId}
            required
            value={contactPersonName}
            onChange={(e) => setContactPersonName(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={phoneId} className="eyebrow block text-[0.65rem] text-foreground">
            Primary Contact Number *
          </label>
          <input
            id={phoneId}
            required
            value={primaryPhone}
            onChange={(e) => setPrimaryPhone(e.target.value)}
            className={`${inputCls} font-num`}
          />
        </div>
        <div>
          <label htmlFor={waId} className="eyebrow block text-[0.65rem] text-foreground">
            WhatsApp Number (with country code) *
          </label>
          <input
            id={waId}
            required
            placeholder="e.g. 918045678900"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            className={`${inputCls} font-num`}
          />
        </div>
      </div>

      <div>
        <label htmlFor={emailId} className="eyebrow block text-[0.65rem] text-foreground">
          Official Email Address *
        </label>
        <input
          id={emailId}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
      </div>

      {error ? (
        <div className="flex items-start gap-2 border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {savedOk ? (
        <div className="flex items-center gap-2 border border-gold-deep/40 bg-sand p-3 text-sm text-ink">
          <CheckCircle2 className="size-4 text-gold-deep" aria-hidden="true" />
          <span>Business contact settings updated across the website.</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="eyebrow inline-flex h-11 cursor-pointer items-center gap-2 bg-ink px-6 text-[0.68rem] text-ink-foreground transition-colors hover:bg-ink-soft disabled:opacity-50"
      >
        {saving ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Save className="size-4" aria-hidden="true" />
        )}
        Save Business Settings
      </button>
    </form>
  );
}
