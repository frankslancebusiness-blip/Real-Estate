import { useState } from "react";
import whatsappIcon from "@/assets/whatsapp-icon.svg";
import { Button, type ButtonProps } from "@/components/ui/button";
import { buildWhatsappUrl } from "@/lib/site";
import { UnlockContactModal } from "./UnlockContactModal";
import { useProtectedContact } from "./useProtectedContact";

type Props = {
  message?: string;
  label?: string;
  variant?: ButtonProps["variant"];
  className?: string;
};

export function WhatsAppButton({
  message = "Hello Aurelle Estates, I would like to know more about your properties.",
  label = "Chat on WhatsApp",
  variant = "outlineDark",
  className,
}: Props) {
  const { authenticated, contact, refreshContact } = useProtectedContact();
  const [modalOpen, setModalOpen] = useState(false);

  if (authenticated && contact) {
    return (
      <Button asChild variant={variant} size="xl" className={className}>
        <a href={buildWhatsappUrl(contact.whatsappNumber, message)} target="_blank" rel="noreferrer">
          <img src={whatsappIcon} alt="" width={20} height={20} className="size-5 shrink-0 rounded-md" />
          {label}
        </a>
      </Button>
    );
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size="xl"
        className={className}
        onClick={() => setModalOpen(true)}
      >
        <img src={whatsappIcon} alt="" width={20} height={20} className="size-5 shrink-0 rounded-md" />
        {label}
      </Button>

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
