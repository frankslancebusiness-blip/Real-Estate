import { LegalDocument, type LegalSection } from "@/components/site/LegalDocument";
import { usePageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const officeAddress = site.addressLines.join(", ");

const sections: readonly LegalSection[] = [
  {
    number: "1",
    title: "About Our Services",
    paragraphs: [
      `${site.name} provides an online platform for discovering, listing and enquiring about real estate properties, including residential plots, agricultural lands, villas, apartments and commercial properties.`,
    ],
  },
  {
    number: "2",
    title: "User Registration",
    paragraphs: [
      "Users may be required to register or log in to access complete property details, submit property listings or use certain features. Users are responsible for providing accurate information and maintaining the confidentiality of their login credentials.",
    ],
  },
  {
    number: "3",
    title: "Property Listings",
    groups: [
      {
        intro: "Users submitting property listings must ensure that:",
        bullets: [
          "All property information, pricing and photographs are accurate.",
          "They have the legal authority to advertise the property.",
          "Uploaded content does not violate third-party rights.",
          "Listings comply with applicable real estate laws and regulations.",
        ],
      },
    ],
  },
  {
    number: "4",
    title: "Property Approval",
    paragraphs: [
      "All customer-submitted properties are subject to administrative review. We reserve the right to approve, reject, suspend or remove listings that violate our policies or contain misleading information.",
      "Listing approval does not constitute legal verification of property ownership or documentation.",
    ],
  },
  {
    number: "5",
    title: "Property Information & Verification",
    paragraphs: [
      "Property prices, availability, dimensions and other details may change without prior notice. Users are advised to independently verify ownership documents, legal approvals, applicable RERA registration, property boundaries and other relevant information before making any financial commitment.",
    ],
  },
  {
    number: "6",
    title: "Property & Loan Enquiries",
    paragraphs: [
      "Our website provides enquiry facilities for properties and financial assistance. Submitting a loan enquiry does not guarantee loan approval, eligibility, interest rates or disbursement. Loan decisions are subject to the respective financial institution's policies.",
    ],
  },
  {
    number: "7",
    title: "Prohibited Activities",
    groups: [
      {
        intro: "Users must not:",
        bullets: [
          "Publish fraudulent or misleading property listings.",
          "Submit false personal or property information.",
          "Upload unauthorised or copyrighted materials.",
          "Attempt to access restricted areas of the website.",
          "Misuse customer information or engage in spam activities.",
        ],
      },
    ],
  },
  {
    number: "8",
    title: "Intellectual Property",
    paragraphs: [
      "Website designs, logos, branding, text and original content are protected by applicable intellectual property laws. Users retain ownership of their submitted content and grant us permission to display and promote their listings through the platform.",
    ],
  },
  {
    number: "9",
    title: "Limitation of Liability",
    paragraphs: [
      `To the extent permitted by applicable law, ${site.name} shall not be responsible for losses arising from inaccurate third-party listings, property disputes, fraudulent representations, independent transactions or unsuccessful loan applications.`,
      "Nothing in these terms excludes rights or liabilities that cannot legally be excluded.",
    ],
  },
  {
    number: "10",
    title: "Account Suspension",
    paragraphs: [
      "We reserve the right to restrict or terminate user accounts involved in fraudulent activities, policy violations or misuse of our services.",
    ],
  },
  {
    number: "11",
    title: "Changes to Terms",
    paragraphs: [
      "We may update these Terms and Conditions periodically. Updated terms will be published on this page with the revised effective date.",
    ],
  },
  {
    number: "12",
    title: "Governing Law",
    paragraphs: [
      "These Terms and Conditions shall be governed by the applicable laws of India, subject to applicable consumer protection rights.",
    ],
  },
  {
    number: "13",
    title: "Contact Us",
    paragraphs: ["For questions regarding these Terms and Conditions, please contact us."],
    contactDetails: [
      { label: "Company", value: site.name },
      { label: "Email", value: site.email, href: `mailto:${site.email}` },
      { label: "Phone", value: site.maskedPhone },
      { label: "Address", value: officeAddress },
    ],
  },
];

export function TermsPage() {
  usePageMeta(
    "Terms & Conditions",
    `Read the Terms & Conditions governing use of the ${site.name} real estate platform, property listings, enquiries and services.`,
  );

  return (
    <LegalDocument
      eyebrow="Legal & Compliance"
      title="Terms & Conditions"
      intro={`Please read the terms governing property discovery, customer submissions, loan enquiries and advisory services on ${site.name}.`}
      lastUpdated={site.legalUpdatedAt}
      leadParagraphs={[
        `Welcome to ${site.name}. By accessing or using our website, you agree to comply with the following Terms and Conditions. Please read them carefully before using our services.`,
      ]}
      sections={sections}
      companionLink={{ to: "/privacy-policy", label: "Read our Privacy Policy" }}
    />
  );
}
