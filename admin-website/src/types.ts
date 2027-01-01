import { z } from "zod";
import {
  areaUnitValues,
  availabilityStatusValues,
  nearbyLandmarkSchema,
  propertySpecsSchema,
  type AreaUnit,
  type AvailabilityStatus,
  type NearbyLandmark,
  type PropertySpecs,
} from "./property-specs";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES_PER_LISTING = 8;

export const imageMimeToExtension: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export const docMimeToExtension: Record<string, string> = {
  ...imageMimeToExtension,
  "application/pdf": "pdf",
};

export const landDocumentSchema = z.object({
  url: z.string().trim().min(1),
  name: z.string().trim().min(1).max(160),
});
export type LandDocumentAttachment = z.infer<typeof landDocumentSchema>;

export function validateDocumentFile(file: {
  name: string;
  type: string;
  size: number;
}): { ok: true; ext: string } | { ok: false; error: string } {
  const mime = file.type.toLowerCase();
  const extFromName = file.name.toLowerCase().endsWith(".pdf") ? "pdf" : undefined;
  const ext = docMimeToExtension[mime] ?? extFromName;
  if (!ext) {
    return {
      ok: false,
      error: `Unsupported file (${file.name}). Upload PDF, JPG, PNG, WebP, or AVIF (max 5 MB).`,
    };
  }
  if (file.size <= 0) {
    return { ok: false, error: `${file.name} appears to be empty.` };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `${file.name} is ${mb} MB. Each document must be max 5 MB.`,
    };
  }
  return { ok: true, ext };
}

export function validateImageFile(file: {
  name: string;
  type: string;
  size: number;
}): { ok: true; ext: string } | { ok: false; error: string } {
  const ext = imageMimeToExtension[file.type.toLowerCase()];
  if (!ext) {
    return {
      ok: false,
      error: `Unsupported file (${file.name}). Please upload JPG, PNG, WebP, or AVIF images.`,
    };
  }
  if (file.size <= 0) {
    return { ok: false, error: `${file.name} appears to be empty.` };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `${file.name} is ${mb} MB. Each image must be max 5 MB.`,
    };
  }
  return { ok: true, ext };
}

export const categories = [
  { slug: "luxury-villas", name: "Luxury Villas" },
  { slug: "residential-apartments", name: "Residential Apartments" },
  { slug: "commercial-properties", name: "Commercial Properties" },
  { slug: "independent-houses", name: "Independent Houses" },
  { slug: "residential-plots", name: "Residential Plots" },
  { slug: "investment-properties", name: "Investment Properties" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];
export type LandStatus = "pending" | "approved" | "rejected";

export const leadEnquiryTypeValues = [
  "Contact Request",
  "Phone Number Viewed",
  "WhatsApp Enquiry",
  "Site Visit Request",
] as const;
export type LeadEnquiryType = (typeof leadEnquiryTypeValues)[number];

export const leadStatusValues = ["New", "Contacted", "Scheduled", "Closed"] as const;
export type LeadStatus = (typeof leadStatusValues)[number];

export type BusinessSettings = {
  businessName: string;
  primaryPhone: string;
  whatsappNumber: string;
  email: string;
  contactPersonName: string;
  updatedAt: string;
};

export type PropertyLead = {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
  propertyLocation: string;
  propertyPrice: string;
  enquiryType: LeadEnquiryType;
  status: LeadStatus;
  notes?: string | undefined;
  createdAt: string;
};

export type CustomerSummary = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
};

export const landTypeOptions = [
  "Residential Plot",
  "Agricultural / Estate Land",
  "Luxury Villa",
  "Independent House",
  "Residential Apartment",
  "Commercial Building",
] as const;

export const landTypeToCategory: Record<(typeof landTypeOptions)[number], CategorySlug> = {
  "Residential Plot": "residential-plots",
  "Agricultural / Estate Land": "investment-properties",
  "Luxury Villa": "luxury-villas",
  "Independent House": "independent-houses",
  "Residential Apartment": "residential-apartments",
  "Commercial Building": "commercial-properties",
};

export type LandRecord = {
  id: string;
  propertyCode?: string | undefined;
  slug: string;
  title: string;
  location: string;
  type: string;
  categories: CategorySlug[];
  price: string;
  priceCrores: number;
  areaSqFt: number;
  areaUnit?: AreaUnit | undefined;
  areaLabel: string;
  bedrooms?: number | undefined;
  bathrooms?: number | undefined;
  negotiable?: boolean | undefined;
  availabilityStatus?: AvailabilityStatus | undefined;
  mapQuery?: string | undefined;
  images: string[];
  pattaDocument?: LandDocumentAttachment | undefined;
  approvalDocument?: LandDocumentAttachment | undefined;
  summary: string;
  description: string;
  amenities: string[];
  specs?: PropertySpecs | undefined;
  nearbyLandmarks?: NearbyLandmark[] | undefined;
  submittedBy: "admin" | "customer";
  customerId?: string | undefined;
  customerName?: string | undefined;
  customerPhone?: string | undefined;
  customerEmail?: string | undefined;
  status: LandStatus;
  adminNote?: string | undefined;
  createdAt: string;
  updatedAt: string;
};

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid admin email."),
  password: z.string().min(1, "Please enter the admin password."),
});

const categorySlugValues: readonly [CategorySlug, ...CategorySlug[]] = [
  "luxury-villas",
  "residential-apartments",
  "commercial-properties",
  "independent-houses",
  "residential-plots",
  "investment-properties",
];

export const adminLandSchema = z.object({
  title: z.string().trim().min(3, "Please enter a title.").max(120),
  location: z.string().trim().min(2, "Please enter a location.").max(120),
  type: z.string().trim().min(2).max(60),
  category: z.enum(categorySlugValues).optional(),
  priceCrores: z.coerce.number().positive("Amount must be greater than 0.").max(500),
  areaSqFt: z.coerce.number().int().min(100, "Area must be at least 100 sq ft.").max(10_000_000),
  areaUnit: z.enum(areaUnitValues).default("sq.ft"),
  areaLabel: z.string().trim().min(2).max(40).default("Plot area"),
  bedrooms: z.coerce.number().int().min(0).max(50).optional(),
  bathrooms: z.coerce.number().int().min(0).max(50).optional(),
  negotiable: z.boolean().default(true),
  availabilityStatus: z.enum(availabilityStatusValues).default("Available"),
  mapQuery: z.string().trim().max(180).optional(),
  images: z.array(z.string().trim().min(1)).min(1, "Please upload at least one image.").max(8),
  pattaDocument: landDocumentSchema.optional(),
  approvalDocument: landDocumentSchema.optional(),
  summary: z.string().trim().max(240).optional(),
  description: z.string().trim().min(10, "Please enter a description (at least 10 characters).").max(2000),
  amenitiesText: z.string().trim().max(1000).default(""),
  specs: propertySpecsSchema.optional(),
  nearbyLandmarks: z.array(nearbyLandmarkSchema).max(12).optional(),
});

export const adminReviewSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["pending", "approved", "rejected"]),
  adminNote: z.string().trim().max(300).optional(),
});

export const adminUpdateLandSchema = adminLandSchema.extend({
  id: z.string().min(1),
});

export const adminSettingsSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required.").max(120),
  primaryPhone: z
    .string()
    .trim()
    .min(7, "Please enter a valid primary contact number.")
    .max(24)
    .regex(/^[\d\s+\-().]+$/, "Invalid phone format."),
  whatsappNumber: z
    .string()
    .trim()
    .min(7, "Please enter a valid WhatsApp number with country code.")
    .max(24)
    .regex(/^[\d\s+\-().]+$/, "Invalid WhatsApp number."),
  email: z.string().trim().email("Please enter a valid business email.").max(120),
  contactPersonName: z.string().trim().min(2, "Contact person name is required.").max(120),
});

export const adminLeadUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(leadStatusValues),
  notes: z.string().trim().max(500).optional(),
});

export type AdminLandInput = z.infer<typeof adminLandSchema>;
export type AdminUpdateLandInput = z.infer<typeof adminUpdateLandSchema>;
export type AdminReviewInput = z.infer<typeof adminReviewSchema>;
export type AdminSettingsInput = z.infer<typeof adminSettingsSchema>;
export type AdminLeadUpdateInput = z.infer<typeof adminLeadUpdateSchema>;

export function formatCrorePrice(crores: number): string {
  if (crores < 1) {
    const lakhs = Math.round(crores * 100 * 10) / 10;
    return `₹${lakhs} Lakh`;
  }
  const rounded = Math.round(crores * 100) / 100;
  return `₹${rounded} Cr`;
}

export function parseAmenitiesText(raw: string): string[] {
  const parts = raw
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : ["Clear title", "Verified site details"];
}

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "land-listing";
}
