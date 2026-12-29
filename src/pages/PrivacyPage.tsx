import { LegalDocument, type LegalSection } from "@/components/site/LegalDocument";
import { usePageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const officeAddress = site.addressLines.join(", ");

const sections: readonly LegalSection[] = [
  {
    number: "1",
    title: "Information We Collect",
    paragraphs: ["We may collect the following information depending on the services you use."],
    groups: [
      {
        heading: "Personal Information",
        bullets: [
          "Full name",
          "Mobile number",
          "Email address",
          "City and location",
          "Account registration details",
        ],
      },
      {
        heading: "Property Information",
        bullets: [
          "Property descriptions and photographs",
          "Property location and pricing",
          "Property specifications",
          "Owner or authorised representative contact details",
        ],
      },
      {
        heading: "Loan Enquiry Information",
        bullets: [
          "Applicant name and contact details",
          "Required loan amount",
          "Employment information",
          "Monthly income, where requested",
          "Loan preferences",
        ],
      },
      {
        heading: "Technical Information",
        bullets: [
          "IP address",
          "Browser and device information",
          "Website usage information",
          "Cookies and session information",
        ],
      },
    ],
  },
  {
    number: "2",
    title: "How We Use Your Information",
    groups: [
      {
        intro: "We use your information to:",
        bullets: [
          "Create and manage user accounts.",
          "Authenticate users and maintain account security.",
          "Review, approve and publish property listings.",
          "Respond to property and loan enquiries.",
          "Connect interested buyers with property owners where authorised.",
          "Improve website performance and user experience.",
          "Prevent fraud and unauthorised activities.",
          "Comply with applicable legal obligations.",
        ],
      },
    ],
  },
  {
    number: "3",
    title: "Property Listing Visibility",
    paragraphs: [
      "When you submit a property for publication, approved property descriptions, photographs, pricing and location details may become visible to website visitors or registered users.",
      "Personal contact information will be displayed or shared according to the permissions communicated to you during submission.",
    ],
  },
  {
    number: "4",
    title: "Information Sharing",
    groups: [
      {
        intro:
          "We do not sell your personal information. However, we may share relevant information with:",
        bullets: [
          "Property owners or authorised representatives to process your enquiries.",
          "Financial institutions or authorised loan partners with your consent.",
          "Technology providers responsible for hosting, authentication and data storage.",
          "Government or regulatory authorities when legally required.",
        ],
      },
    ],
  },
  {
    number: "5",
    title: "Data Security",
    paragraphs: [
      "We implement reasonable technical and organisational security measures to protect personal information against unauthorised access, misuse, alteration and disclosure. However, no internet-based system can guarantee absolute security.",
    ],
  },
  {
    number: "6",
    title: "Cookies",
    paragraphs: [
      "Our website may use cookies and similar technologies to maintain login sessions, remember preferences, improve functionality and understand website usage. You can manage cookies through your browser settings. Disabling essential cookies may affect certain features.",
    ],
  },
  {
    number: "7",
    title: "Third-Party Services",
    paragraphs: [
      "Our website may use third-party services, including Cloudflare, Supabase and Google Authentication, for hosting, security, authentication and database management. These providers process information according to their applicable privacy policies and service terms.",
    ],
  },
  {
    number: "8",
    title: "Data Retention",
    paragraphs: [
      "We retain personal information only for as long as necessary to provide our services, manage active listings, process enquiries, resolve disputes and fulfil applicable legal obligations. Information will be deleted or anonymised when retention is no longer required.",
    ],
  },
  {
    number: "9",
    title: "Your Privacy Rights",
    groups: [
      {
        intro: "Subject to applicable laws, you may request to:",
        bullets: [
          "Access your personal information.",
          "Correct inaccurate information.",
          "Delete your account and personal information.",
          "Remove your property listings.",
          "Withdraw previously provided consent.",
          "Opt out of promotional communications.",
          "Submit a privacy-related complaint.",
        ],
      },
    ],
    closing: [
      "You can exercise these rights by contacting us through the details provided below.",
    ],
  },
  {
    number: "10",
    title: "Children's Privacy",
    paragraphs: [
      "Our services are intended for individuals aged 18 years and above. We do not knowingly collect personal information from individuals under 18.",
    ],
  },
  {
    number: "11",
    title: "Updates to This Policy",
    paragraphs: [
      "We may update this Privacy Policy periodically to reflect changes in our services, technologies or legal requirements. Any revisions will be published on this page.",
    ],
  },
  {
    number: "12",
    title: "Contact & Grievance Redressal",
    paragraphs: [
      "For privacy-related enquiries, complaints or data deletion requests, please contact us.",
    ],
    contactDetails: [
      { label: "Company", value: site.name },
      { label: "Grievance Contact", value: site.grievanceContact },
      { label: "Email", value: site.email, href: `mailto:${site.email}` },
      { label: "Phone", value: site.maskedPhone },
      { label: "Address", value: officeAddress },
    ],
  },
];

export function PrivacyPage() {
  usePageMeta(
    "Privacy Policy",
    `Learn how ${site.name} collects, uses, stores and protects personal, property and loan enquiry information.`,
  );

  return (
    <LegalDocument
      eyebrow="Privacy & Data Protection"
      title="Privacy Policy"
      intro={`How ${site.name} collects, uses, stores and protects personal, property and loan enquiry information across our platform.`}
      lastUpdated={site.legalUpdatedAt}
      leadParagraphs={[
        `At ${site.name}, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store and protect your information when you access our website and services.`,
      ]}
      sections={sections}
      companionLink={{ to: "/terms-and-conditions", label: "Read our Terms & Conditions" }}
    />
  );
}
