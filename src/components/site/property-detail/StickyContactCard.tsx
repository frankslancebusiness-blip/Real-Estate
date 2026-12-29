import {
  CalendarClock,
  Check,
  Copy,
  Lock,
  LogOut,
  PhoneCall,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import whatsappIcon from "@/assets/whatsapp-icon.svg";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { LeadEnquiryType } from "@/lib/land-portal";
import type { Property } from "@/lib/properties";
import { calculatePricePerUnit } from "@/lib/property-specs";
import { buildWhatsappUrl, site } from "@/lib/site";
import { UnlockContactModal, type IntendedContactAction } from "../UnlockContactModal";
import { useProtectedContact } from "../useProtectedContact";

function actionToEnquiryType(action: IntendedContactAction): LeadEnquiryType {
  switch (action) {
    case "phone":
      return "Phone Number Viewed";
    case "whatsapp":
      return "WhatsApp Enquiry";
    case "visit":
      return "Site Visit Request";
    default:
      return "Contact Request";
  }
}

export function StickyContactCard({ property }: { property: Property }) {
  const { authenticated, customer, contact, recordLead, signOutCustomer } = useProtectedContact();

  const [modalOpen, setModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<IntendedContactAction>("phone");
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [visitFormOpen, setVisitFormOpen] = useState(false);
  const [visitNotes, setVisitNotes] = useState("");
  const visitNotesId = useId();
  const oauthHandledRef = useRef(false);

  const propertyId = property.propertyCode ?? property.id ?? property.slug.toUpperCase();
  const pricePerUnit = calculatePricePerUnit(
    property.price,
    property.areaSqFt,
    property.areaUnit ?? "sq.ft",
    property.specs,
  );
  const availability = property.availabilityStatus ?? "Available";
  const negotiableText = property.negotiable === false ? "Fixed Price" : "Negotiable";

  const propertyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/properties/${property.slug}`
      : `/properties/${property.slug}`;

  const whatsappMessage = [
    `Hello Aurelle Estates, I am interested in ${property.title} located in ${property.location}, listed at ${property.price}.`,
    `Property ID: ${propertyId}`,
    "Please share more details and site visit availability.",
    `Property Link: ${propertyUrl}`,
  ].join("\n\n");

  const fulfillAction = useCallback(
    async (action: IntendedContactAction, notes?: string) => {
      const res = await recordLead({
        propertyId,
        propertySlug: property.slug,
        propertyTitle: property.title,
        propertyLocation: property.location,
        propertyPrice: property.price,
        enquiryType: actionToEnquiryType(action),
        ...(notes?.trim() ? { notes: notes.trim() } : {}),
      });

      if (!res.ok) {
        setStatusNotice(res.error);
        return;
      }

      setRevealed(true);
      if (action === "visit") {
        setVisitFormOpen(false);
        setVisitNotes("");
        setStatusNotice("Site visit request recorded. Our advisory team will confirm your slot shortly.");
      } else if (action === "whatsapp") {
        setStatusNotice("Contact details unlocked and WhatsApp enquiry recorded.");
        window.open(
          buildWhatsappUrl(res.contact.whatsappNumber, whatsappMessage),
          "_blank",
          "noopener,noreferrer",
        );
      } else {
        setStatusNotice("Contact details unlocked. Your enquiry has been shared with Aurelle Estates.");
      }
    },
    [
      property.location,
      property.price,
      property.slug,
      property.title,
      propertyId,
      recordLead,
      whatsappMessage,
    ],
  );

  // Automatically complete action after OAuth redirect back to this property page
  useEffect(() => {
    if (!authenticated || oauthHandledRef.current || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const param = url.searchParams.get("unlockAction");
    if (param === "phone" || param === "contact" || param === "whatsapp" || param === "visit") {
      oauthHandledRef.current = true;
      url.searchParams.delete("unlockAction");
      window.history.replaceState({}, "", url.toString());
      void fulfillAction(param);
    } else if (authenticated) {
      setRevealed(true);
    }
  }, [authenticated, fulfillAction]);

  function handleActionClick(action: IntendedContactAction) {
    setStatusNotice(null);
    if (!authenticated) {
      setPendingAction(action);
      setModalOpen(true);
      return;
    }
    if (action === "visit") {
      setVisitFormOpen((v) => !v);
      return;
    }
    void fulfillAction(action);
  }

  async function handleCopyNumber() {
    if (!contact?.primaryPhone) return;
    try {
      await navigator.clipboard.writeText(contact.primaryPhone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusNotice(`Copy number: ${contact.primaryPhone}`);
    }
  }

  const showUnlockedDetails = authenticated && Boolean(contact) && revealed;

  return (
    <>
      <aside className="border border-border bg-card shadow-elegant lg:sticky lg:top-28">
        <div className="border-b border-border bg-ink px-6 py-5 text-ink-foreground">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="eyebrow text-[0.65rem] text-gold">{negotiableText}</span>
            <span className="font-num border border-gold/40 bg-ink-soft px-2.5 py-0.5 text-[0.7rem] text-ink-foreground">
              {availability}
            </span>
          </div>
          <p className="font-num mt-3 text-4xl font-bold text-ink-foreground">{property.price}</p>
          {pricePerUnit ? (
            <p className="font-num mt-1 text-sm font-semibold text-gold">{pricePerUnit}</p>
          ) : null}
        </div>

        <div className="space-y-5 p-6">
          <dl className="grid grid-cols-2 gap-4 border-b border-border pb-4 text-xs">
            <div>
              <dt className="eyebrow text-[0.6rem] text-muted-foreground">Property ID</dt>
              <dd className="font-num mt-1 text-sm font-bold text-ink">{propertyId}</dd>
            </div>
            <div>
              <dt className="eyebrow text-[0.6rem] text-muted-foreground">Represented by</dt>
              <dd className="mt-1 text-sm font-bold text-ink">
                {contact?.businessName ?? site.name}
              </dd>
            </div>
          </dl>

          <div className="border border-border bg-background p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow text-[0.62rem] text-gold-deep">
                {showUnlockedDetails ? "Official Business Contact" : "Protected Contact"}
              </p>
              {showUnlockedDetails ? (
                <UserCheck className="size-4 text-gold-deep" aria-hidden="true" />
              ) : (
                <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
              )}
            </div>

            {showUnlockedDetails && contact ? (
              <div className="mt-3 space-y-3">
                <p className="text-xs font-medium text-muted-foreground">
                  {contact.contactPersonName} · {contact.businessName}
                </p>
                <p className="font-num text-xl font-bold text-ink">{contact.primaryPhone}</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="gold" size="default" className="w-full">
                    <a href={contact.phoneHref}>
                      <PhoneCall className="size-4" aria-hidden="true" />
                      Call Now
                    </a>
                  </Button>
                  <Button
                    type="button"
                    variant="outlineDark"
                    size="default"
                    className="w-full"
                    onClick={() => {
                      void handleCopyNumber();
                    }}
                  >
                    {copied ? (
                      <>
                        <Check className="size-4 text-gold-deep" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-4" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ink"
                  size="default"
                  className="w-full"
                  onClick={() => {
                    void fulfillAction("whatsapp");
                  }}
                >
                  <img src={whatsappIcon} alt="" width={18} height={18} className="size-4.5 rounded-full" />
                  WhatsApp Enquiry
                </Button>
              </div>
            ) : (
              <p className="font-num mt-2 text-lg font-bold tracking-wide text-ink">
                {site.maskedPhone}
              </p>
            )}
          </div>

          {!showUnlockedDetails ? (
            <div className="space-y-2.5">
              <Button
                type="button"
                variant="gold"
                size="xl"
                className="w-full"
                onClick={() => handleActionClick("phone")}
              >
                <PhoneCall className="size-4" aria-hidden="true" />
                Get Phone Number
              </Button>
              <Button
                type="button"
                variant="outlineDark"
                size="xl"
                className="w-full border-ink text-ink hover:bg-ink hover:text-ink-foreground"
                onClick={() => handleActionClick("contact")}
              >
                Contact Aurelle Estates
              </Button>
            </div>
          ) : null}

          <Button
            type="button"
            variant="outlineDark"
            size="lg"
            className="w-full border-ink text-ink hover:bg-ink hover:text-ink-foreground"
            onClick={() => handleActionClick("visit")}
          >
            <CalendarClock className="size-4" aria-hidden="true" />
            Schedule Site Visit
          </Button>

          {visitFormOpen && authenticated ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void fulfillAction("visit", visitNotes);
              }}
              className="space-y-3 border border-border bg-background p-3.5"
            >
              <label htmlFor={visitNotesId} className="eyebrow block text-[0.62rem] text-foreground">
                Preferred date or visit notes
              </label>
              <Textarea
                id={visitNotesId}
                rows={2}
                placeholder="e.g. Saturday at 11 AM, family viewing"
                value={visitNotes}
                onChange={(e) => setVisitNotes(e.target.value)}
                className="rounded-none bg-card text-xs"
              />
              <Button type="submit" variant="ink" size="default" className="w-full">
                Confirm Site Visit Request
              </Button>
            </form>
          ) : null}

          {statusNotice ? (
            <p className="border border-gold/40 bg-sand/70 p-3 text-xs leading-relaxed text-ink">
              {statusNotice}
            </p>
          ) : null}

          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
            <span>
              Your contact request is recorded with Aurelle Estates for advisory follow-up. Owner personal
              details remain private.
            </span>
          </div>

          {authenticated && customer ? (
            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="truncate text-muted-foreground">Signed in as {customer.fullName}</span>
              <button
                type="button"
                onClick={() => {
                  setRevealed(false);
                  setStatusNotice(null);
                  void signOutCustomer();
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold text-gold-deep hover:text-ink"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </aside>

      {/* Mobile sticky bottom contact action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/35 bg-ink px-4 py-3 text-ink-foreground shadow-elegant lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-num text-lg font-bold text-gold">{property.price}</p>
            <p className="font-num truncate text-[11px] text-ink-muted">
              {showUnlockedDetails && contact ? contact.primaryPhone : site.maskedPhone}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {showUnlockedDetails && contact ? (
              <>
                <Button asChild variant="gold" size="default">
                  <a href={contact.phoneHref}>Call Now</a>
                </Button>
                <Button
                  type="button"
                  variant="outlineLight"
                  size="default"
                  onClick={() => {
                    void fulfillAction("whatsapp");
                  }}
                >
                  WhatsApp
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="gold"
                  size="default"
                  onClick={() => handleActionClick("phone")}
                >
                  Get Phone
                </Button>
                <Button
                  type="button"
                  variant="outlineLight"
                  size="default"
                  onClick={() => handleActionClick("visit")}
                >
                  Visit
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <UnlockContactModal
        open={modalOpen}
        propertyTitle={property.title}
        intendedAction={pendingAction}
        onClose={() => setModalOpen(false)}
        onAuthenticated={async (action) => {
          await fulfillAction(action);
        }}
      />
    </>
  );
}
