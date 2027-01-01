import { createClient } from "@supabase/supabase-js";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  BusinessSettings,
  CustomerAccount,
  LandDocumentAttachment,
  LandRecord,
  PropertyLead,
} from "./land-portal";
import { landDocumentSchema } from "./land-portal";
import type { CategorySlug } from "./properties";
import {
  areaUnitValues,
  availabilityStatusValues,
  nearbyLandmarkSchema,
  propertySpecsSchema,
  type AreaUnit,
  type AvailabilityStatus,
} from "./property-specs";

export const DATA_DIR = path.resolve(
  process.env["PORTAL_DATA_DIR"] ?? path.join(process.cwd(), ".data"),
);
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
export const STORE_PATH = path.join(DATA_DIR, "land-portal.json");
const SECRET_PATH = path.join(DATA_DIR, ".session-secret");

export const SUPABASE_BUCKET = process.env["SUPABASE_LAND_BUCKET"] ?? "land-images";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: "Aurelle Estates",
  primaryPhone: "+91 80 4567 8900",
  whatsappNumber: "918045678900",
  email: "hello@aurelleestates.com",
  contactPersonName: "Senior Advisory Desk",
  updatedAt: "2026-12-30T00:00:00.000Z",
};

export type StoredCustomer = CustomerAccount & {
  passwordHash: string;
};

export type PortalStore = {
  customers: StoredCustomer[];
  lands: LandRecord[];
  leads: PropertyLead[];
  settings: BusinessSettings;
};

export type SessionPayload = {
  role: "customer";
  sub: string;
  email: string;
  exp: number;
};

export type SupabaseLandRow = {
  id: string;
  slug: string;
  title: string;
  location: string;
  property_type: string;
  categories: string[];
  price: string;
  price_crores: number;
  area_sq_ft: number;
  area_unit?: string | null;
  area_label: string;
  bedrooms: number | null;
  bathrooms: number | null;
  property_code?: string | null;
  negotiable?: boolean | null;
  availability_status?: string | null;
  map_query?: string | null;
  specs?: unknown;
  nearby_landmarks?: unknown;
  images: string[];
  patta_document?: unknown;
  approval_document?: unknown;
  summary: string;
  description: string;
  amenities: string[];
  submitted_by: "admin" | "customer";
  customer_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
  updated_at: string;
};

export type SupabaseCustomerRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  created_at: string;
};

let writeLock: Promise<unknown> = Promise.resolve();

export function withStoreLock<T>(task: () => Promise<T>): Promise<T> {
  const next = writeLock.then(task, task);
  writeLock = next.catch(() => {});
  return next;
}

export function getSupabaseServerClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")): string {
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const actualBuf = scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(actualBuf, expectedBuf);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function ensureDirs() {
  await mkdir(UPLOADS_DIR, { recursive: true });
}

async function getSessionSecret(): Promise<string> {
  const envSecret = process.env["PORTAL_SESSION_SECRET"];
  if (envSecret && envSecret.length >= 16) return envSecret;

  await ensureDirs();
  try {
    const existing = (await readFile(SECRET_PATH, "utf8")).trim();
    if (existing.length >= 32) return existing;
  } catch {
    // Generate and persist a local development signing key on first run.
  }
  const generated = randomBytes(32).toString("hex");
  await writeFile(SECRET_PATH, generated, { mode: 0o600 });
  return generated;
}

export async function signToken(payload: SessionPayload): Promise<string> {
  const secret = await getSessionSecret();
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function isSessionPayload(value: unknown): value is SessionPayload {
  if (!value || typeof value !== "object") return false;
  const role = "role" in value ? value.role : undefined;
  const sub = "sub" in value ? value.sub : undefined;
  const email = "email" in value ? value.email : undefined;
  const exp = "exp" in value ? value.exp : undefined;
  return (
    role === "customer" &&
    typeof sub === "string" &&
    typeof email === "string" &&
    typeof exp === "number"
  );
}

export async function verifyToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;

  const secret = await getSessionSecret();
  const expectedSig = createHmac("sha256", secret).update(body).digest("base64url");
  if (!safeEqualStrings(sig, expectedSig)) return null;

  try {
    const parsed: unknown = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!isSessionPayload(parsed)) return null;
    if (parsed.exp <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function readStringField(obj: object, key: string, fallback: string): string {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return desc && typeof desc.value === "string" && desc.value.trim() ? desc.value.trim() : fallback;
}

function normalizeSettings(raw: unknown): BusinessSettings {
  if (!raw || typeof raw !== "object") return DEFAULT_BUSINESS_SETTINGS;
  return {
    businessName: readStringField(raw, "businessName", DEFAULT_BUSINESS_SETTINGS.businessName),
    primaryPhone: readStringField(raw, "primaryPhone", DEFAULT_BUSINESS_SETTINGS.primaryPhone),
    whatsappNumber: readStringField(raw, "whatsappNumber", DEFAULT_BUSINESS_SETTINGS.whatsappNumber),
    email: readStringField(raw, "email", DEFAULT_BUSINESS_SETTINGS.email),
    contactPersonName: readStringField(
      raw,
      "contactPersonName",
      DEFAULT_BUSINESS_SETTINGS.contactPersonName,
    ),
    updatedAt: readStringField(raw, "updatedAt", DEFAULT_BUSINESS_SETTINGS.updatedAt),
  };
}

export async function readStore(): Promise<PortalStore> {
  await ensureDirs();
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      const customers =
        "customers" in parsed && Array.isArray(parsed.customers) ? parsed.customers : [];
      const lands = "lands" in parsed && Array.isArray(parsed.lands) ? parsed.lands : [];
      const leads = "leads" in parsed && Array.isArray(parsed.leads) ? parsed.leads : [];
      const settings =
        "settings" in parsed ? normalizeSettings(parsed.settings) : DEFAULT_BUSINESS_SETTINGS;
      return { customers, lands, leads, settings };
    }
    return { customers: [], lands: [], leads: [], settings: DEFAULT_BUSINESS_SETTINGS };
  } catch {
    const seeded: PortalStore = {
      customers: [
        {
          id: "demo-customer-1",
          fullName: "Ravi Kumar",
          email: "ravi@example.com",
          phone: "+91 98450 12345",
          passwordHash: hashPassword("Customer123!"),
          createdAt: new Date().toISOString(),
        },
      ],
      lands: [],
      leads: [],
      settings: DEFAULT_BUSINESS_SETTINGS,
    };
    await writeFile(STORE_PATH, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }
}

export async function writeStore(store: PortalStore): Promise<void> {
  await ensureDirs();
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

function isCategorySlug(value: string): value is CategorySlug {
  return [
    "luxury-villas",
    "residential-apartments",
    "commercial-properties",
    "independent-houses",
    "residential-plots",
    "investment-properties",
  ].includes(value);
}

function isAreaUnit(value: unknown): value is AreaUnit {
  return typeof value === "string" && areaUnitValues.some((u) => u === value);
}

function isAvailabilityStatus(value: unknown): value is AvailabilityStatus {
  return typeof value === "string" && availabilityStatusValues.some((s) => s === value);
}

function parseDocField(raw: unknown): LandDocumentAttachment | undefined {
  const res = landDocumentSchema.safeParse(raw);
  return res.success ? res.data : undefined;
}

export function mapSupabaseLandRow(row: SupabaseLandRow): LandRecord {
  const validCategories = (row.categories ?? []).filter(isCategorySlug);
  const parsedSpecs = propertySpecsSchema.safeParse(row.specs);
  const pattaDocument = parseDocField(row.patta_document);
  const approvalDocument = parseDocField(row.approval_document);
  const parsedLandmarks = Array.isArray(row.nearby_landmarks)
    ? row.nearby_landmarks
        .map((item) => nearbyLandmarkSchema.safeParse(item))
        .filter((r) => r.success)
        .map((r) => r.data)
    : undefined;

  return {
    id: row.id,
    ...(row.property_code ? { propertyCode: row.property_code } : {}),
    slug: row.slug,
    title: row.title,
    location: row.location,
    type: row.property_type,
    categories: validCategories.length > 0 ? validCategories : ["residential-plots"],
    price: row.price,
    priceCrores: row.price_crores,
    areaSqFt: row.area_sq_ft,
    ...(isAreaUnit(row.area_unit) ? { areaUnit: row.area_unit } : {}),
    areaLabel: row.area_label,
    ...(row.bedrooms ? { bedrooms: row.bedrooms } : {}),
    ...(row.bathrooms ? { bathrooms: row.bathrooms } : {}),
    ...(typeof row.negotiable === "boolean" ? { negotiable: row.negotiable } : {}),
    ...(isAvailabilityStatus(row.availability_status)
      ? { availabilityStatus: row.availability_status }
      : {}),
    ...(row.map_query ? { mapQuery: row.map_query } : {}),
    ...(parsedSpecs.success ? { specs: parsedSpecs.data } : {}),
    ...(parsedLandmarks && parsedLandmarks.length > 0 ? { nearbyLandmarks: parsedLandmarks } : {}),
    images: row.images ?? [],
    ...(pattaDocument ? { pattaDocument } : {}),
    ...(approvalDocument ? { approvalDocument } : {}),
    summary: row.summary,
    description: row.description,
    amenities: row.amenities ?? [],
    submittedBy: row.submitted_by,
    ...(row.customer_id ? { customerId: row.customer_id } : {}),
    ...(row.customer_name ? { customerName: row.customer_name } : {}),
    ...(row.customer_phone ? { customerPhone: row.customer_phone } : {}),
    ...(row.customer_email ? { customerEmail: row.customer_email } : {}),
    status: row.status,
    ...(row.admin_note ? { adminNote: row.admin_note } : {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
