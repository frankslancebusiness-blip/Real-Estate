import { z } from "zod";
import { isValidPhone } from "./enquiry";
import type { CategorySlug, Property } from "./properties";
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
      error: `Unsupported document (${file.name}). Upload PDF, JPG, PNG, WebP, or AVIF (max 5 MB).`,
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
      error: `Unsupported file format (${file.name}). Please upload JPG, PNG, WebP, or AVIF images.`,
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

export const landStatusValues = ["pending", "approved", "rejected"] as const;
export type LandStatus = (typeof landStatusValues)[number];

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

export type PublicBusinessContact = {
  businessName: string;
  primaryPhone: string;
  phoneHref: string;
  whatsappNumber: string;
  email: string;
  contactPersonName: string;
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

export type CustomerAccount = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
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

export const customerRegisterSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(20)
    .regex(/^[\d\s+\-().]+$/, "Phone number may contain digits, spaces, + and - only."),
  password: z.string().min(6, "Password must be at least 6 characters.").max(100),
});

export const customerLoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
});

/** Extracts digits and takes last 10 digits for canonical Indian/international phone matching. */
export function normalizePhoneDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export const customerPhoneLoginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your mobile number.")
    .max(25, "Phone number is too long.")
    .refine(isValidPhone, "Enter a valid phone number with 10 to 15 digits."),
  fullName: z.string().trim().max(100).optional(),
});

export type CustomerPhoneLoginInput = z.infer<typeof customerPhoneLoginSchema>;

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

const categorySlugEnum = z.enum(categorySlugValues);

export const landSubmissionSchema = z.object({
  title: z.string().trim().min(3, "Please enter a title for the land or property.").max(120),
  location: z.string().trim().min(2, "Please enter the location.").max(120),
  type: z.string().trim().min(2, "Please select a property or land type.").max(60),
  category: categorySlugEnum.optional(),
  priceCrores: z.coerce
    .number()
    .positive("Amount must be greater than 0.")
    .max(500, "Please check the price in Crores."),
  areaSqFt: z.coerce
    .number()
    .int("Area must be a whole number in sq ft.")
    .min(100, "Area must be at least 100 sq ft.")
    .max(10_000_000),
  areaUnit: z.enum(areaUnitValues).default("sq.ft"),
  areaLabel: z.string().trim().min(2).max(40).default("Plot area"),
  bedrooms: z.coerce.number().int().min(0).max(50).optional(),
  bathrooms: z.coerce.number().int().min(0).max(50).optional(),
  negotiable: z.boolean().default(true),
  availabilityStatus: z.enum(availabilityStatusValues).default("Available"),
  mapQuery: z.string().trim().max(180).optional(),
  images: z
    .array(z.string().trim().min(1))
    .min(1, "Please upload at least one image of the land.")
    .max(8, "You can attach up to 8 images."),
  pattaDocument: landDocumentSchema.optional(),
  approvalDocument: landDocumentSchema.optional(),
  summary: z.string().trim().max(240).optional(),
  description: z
    .string()
    .trim()
    .min(10, "Please add a short description of the land (at least 10 characters).")
    .max(2000),
  amenitiesText: z.string().trim().max(1000).default(""),
  specs: propertySpecsSchema.optional(),
  nearbyLandmarks: z.array(nearbyLandmarkSchema).max(12).optional(),
});

export const adminReviewSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["approved", "rejected"]),
  adminNote: z.string().trim().max(300).optional(),
});

export const propertyLeadInputSchema = z.object({
  propertyId: z.string().trim().min(1).max(100),
  propertySlug: z.string().trim().min(1).max(160),
  propertyTitle: z.string().trim().min(1).max(160),
  propertyLocation: z.string().trim().min(1).max(160),
  propertyPrice: z.string().trim().min(1).max(60),
  enquiryType: z.enum(leadEnquiryTypeValues),
  notes: z.string().trim().max(500).optional(),
});

export const businessSettingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  primaryPhone: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[\d\s+\-().]+$/, "Phone number may contain digits, spaces, + and - only."),
  whatsappNumber: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[\d\s+\-().]+$/, "WhatsApp number may contain digits and country code."),
  email: z.string().trim().email().max(120),
  contactPersonName: z.string().trim().min(2).max(120),
});

export type CustomerRegisterInput = z.infer<typeof customerRegisterSchema>;
export type CustomerLoginInput = z.infer<typeof customerLoginSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type LandSubmissionInput = z.infer<typeof landSubmissionSchema>;
export type AdminReviewInput = z.infer<typeof adminReviewSchema>;
export type PropertyLeadInput = z.infer<typeof propertyLeadInputSchema>;
export type BusinessSettingsInput = z.infer<typeof businessSettingsSchema>;

/** Formats a numeric Crore value into the listing display format ("₹2.4 Cr", "₹85 Lakh"). */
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

/** Public property view — strips any submitted customer phone/email metadata. */
export function landRecordToProperty(record: LandRecord): Property {
  const firstImage = record.images[0] ?? "";
  return {
    id: record.id,
    propertyCode: record.propertyCode ?? `AUR-${record.id.slice(-4).toUpperCase()}`,
    slug: record.slug,
    title: record.title,
    location: record.location,
    type: record.type,
    categories: record.categories,
    price: record.price,
    ...(record.bedrooms ? { bedrooms: record.bedrooms } : {}),
    ...(record.bathrooms ? { bathrooms: record.bathrooms } : {}),
    areaSqFt: record.areaSqFt,
    areaUnit: record.areaUnit ?? "sq.ft",
    areaLabel: record.areaLabel,
    negotiable: record.negotiable ?? true,
    availabilityStatus: record.availabilityStatus ?? "Available",
    ...(record.mapQuery ? { mapQuery: record.mapQuery } : {}),
    image: firstImage,
    images: record.images,
    summary: record.summary,
    description: record.description,
    amenities: record.amenities,
    ...(record.specs ? { specs: record.specs } : {}),
    ...(record.nearbyLandmarks ? { nearbyLandmarks: record.nearbyLandmarks } : {}),
  };
}
