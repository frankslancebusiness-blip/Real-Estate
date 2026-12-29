// Brand and public contact metadata shown across the site.
// Protected business phone & WhatsApp numbers live only in server settings (Admin -> Settings).
export const site = {
  name: "Aurelle Estates",
  tagline: "Luxury real estate advisory, Bengaluru",
  city: "Bengaluru",
  description:
    "Aurelle Estates is a Bengaluru real estate advisory for luxury villas, apartments, commercial property and land, with verified listings and end-to-end guidance.",
  maskedPhone: "+91 XXXXX XXXXX",
  email: "hello@aurelleestates.com",
  grievanceContact: "Grievance Officer, Aurelle Estates",
  legalUpdatedAt: "30 December 2026",
  copyrightYear: 2026,
  addressLines: ["No. 18, Lavelle Road", "Bengaluru, Karnataka 560001"],
  mapQuery: "Lavelle Road, Bengaluru, Karnataka 560001",
  hours: "Monday to Saturday, 10 am to 7 pm",
  social: {
    instagram: "https://www.instagram.com/aurelleestates",
    linkedin: "https://www.linkedin.com/company/aurelleestates",
    facebook: "https://www.facebook.com/aurelleestates",
    youtube: "https://www.youtube.com/@aurelleestates",
  },
} as const;

export const navLinks = [
  { to: "/", label: "Home" },
  { to: "/properties", label: "Properties" },
  { to: "/services", label: "Services" },
  { to: "/home-loan", label: "Home Loan" },
  { to: "/contact", label: "Contact" },
  { to: "/about", label: "About" },
] as const;

export const buySellLinks = [
  { to: "/properties", label: "Buy a Property", description: "Browse verified homes, plots & lands" },
  { to: "/sell", label: "Sell a Property", description: "Share your property details with us" },
  { to: "/customer", label: "Post Your Land", description: "Customer login to upload land details" },
] as const;

export const legalLinks = [
  { to: "/terms-and-conditions", label: "Terms & Conditions" },
  { to: "/privacy-policy", label: "Privacy Policy" },
] as const;

export function buildWhatsappUrl(whatsappNumber: string, message: string) {
  const digits = whatsappNumber.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
