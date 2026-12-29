import { useState } from "react";
import { site } from "@/lib/site";
import { UnlockContactModal } from "./UnlockContactModal";
import { useProtectedContact } from "./useProtectedContact";

export function ProtectedPhone({
  className = "font-num hover:text-gold-deep",
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const { authenticated, contact, refreshContact } = useProtectedContact();
  const [modalOpen, setModalOpen] = useState(false);

  if (authenticated && contact) {
    return (
      <a href={contact.phoneHref} className={className}>
        {contact.primaryPhone}
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`font-num inline-flex cursor-pointer items-center gap-2 text-left transition-colors ${
          tone === "dark"
            ? "text-ink-muted hover:text-gold"
            : "text-foreground hover:text-gold-deep"
        } ${className}`}
      >
        <span>{site.maskedPhone}</span>
        <span className="text-[0.7rem] font-semibold underline decoration-gold/70 underline-offset-4">
          Sign in to view
        </span>
      </button>

      <UnlockContactModal
        open={modalOpen}
        intendedAction="phone"
        onClose={() => setModalOpen(false)}
        onAuthenticated={async () => {
          await refreshContact();
        }}
      />
    </>
  );
}
