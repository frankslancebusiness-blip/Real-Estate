import { useState } from "react";
import mailIcon from "@/assets/mail-icon.svg";
import whatsappIcon from "@/assets/whatsapp-icon.svg";
import { buildWhatsappUrl, site } from "@/lib/site";
import { UnlockContactModal } from "./UnlockContactModal";
import { useProtectedContact } from "./useProtectedContact";

export function FloatingWhatsApp() {
  const { authenticated, contact, refreshContact } = useProtectedContact();
  const [modalOpen, setModalOpen] = useState(false);

  const message = "Hello Aurelle Estates, I would like to know more about your properties.";
  const mailUrl = `mailto:${site.email}?subject=${encodeURIComponent(
    "Property Enquiry — Aurelle Estates",
  )}`;

  return (
    <>
      <div
        aria-label="Quick contact options"
        className="fixed right-4 bottom-4 z-40 flex flex-col items-center gap-2.5 sm:right-7 sm:bottom-7"
      >
        <a
          href={mailUrl}
          aria-label={`Email ${site.name} at ${site.email}`}
          title={`Mail: ${site.email}`}
          className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-white shadow-elegant transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
        >
          <img src={mailIcon} alt="" width={44} height={44} className="size-11 rounded-full" />
        </a>

        {authenticated && contact ? (
          <a
            href={buildWhatsappUrl(contact.whatsappNumber, message)}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with us on WhatsApp"
            title={`WhatsApp: ${contact.primaryPhone}`}
            className="inline-flex size-11 items-center justify-center rounded-full shadow-elegant transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <img src={whatsappIcon} alt="" width={44} height={44} className="size-11 rounded-full" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            aria-label="Sign in to chat on WhatsApp"
            title="Sign in to unlock WhatsApp contact"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full shadow-elegant transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <img src={whatsappIcon} alt="" width={44} height={44} className="size-11 rounded-full" />
          </button>
        )}
      </div>

      <UnlockContactModal
        open={modalOpen}
        intendedAction="whatsapp"
        onClose={() => setModalOpen(false)}
        onAuthenticated={async () => {
          await refreshContact();
        }}
      />
    </>
  );
}
