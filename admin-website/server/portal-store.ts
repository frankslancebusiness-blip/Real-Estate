import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import {
  areaUnitValues,
  availabilityStatusValues,
  nearbyLandmarkSchema,
  propertySpecsSchema,
  type AreaUnit,
  type AvailabilityStatus,
} from "../src/property-specs";
import {
  formatCrorePrice,
  landDocumentSchema,
  landTypeToCategory,
  parseAmenitiesText,
  slugifyTitle,
  type AdminLandInput,
  type AdminReviewInput,
  type AdminUpdateLandInput,
  type BusinessSettings,
  type CategorySlug,
  type CustomerSummary,
  type LandDocumentAttachment,
  type LandRecord,
  type PropertyLead,
} from "../src/types";
import {
  DEFAULT_SETTINGS,
  ensureDirs,
  getSupabaseServerClient,
  readStore,
  SECRET_PATH,
  toEnquiryType,
  toLeadStatus,
  withStoreLock,
  writeStore,
} from "./store-helpers";

export const ADMIN_COOKIE = "aurelle_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const DEFAULT_ADMIN_EMAIL = "admin@aurelleestates.com";
const DEFAULT_ADMIN_PASSWORD = "AurelleAdmin2026!";

type SessionPayload = {
  role: "admin";
  email: string;
  exp: number;
};

type SupabaseLandRow = {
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

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

async function getSessionSecret(): Promise<string> {
  const envSecret = process.env["PORTAL_SESSION_SECRET"];
  if (envSecret && envSecret.length >= 16) return envSecret;

  await ensureDirs();
  try {
    const existing = (await readFile(SECRET_PATH, "utf8")).trim();
    if (existing.length >= 32) return existing;
  } catch {
    // Generate local secret if absent.
  }
  const generated = randomBytes(32).toString("hex");
  await writeFile(SECRET_PATH, generated, { mode: 0o600 });
  return generated;
}

export function resolveAdminCredentials() {
  const email = process.env["ADMIN_EMAIL"]?.trim() || DEFAULT_ADMIN_EMAIL;
  const password = process.env["ADMIN_PASSWORD"] || DEFAULT_ADMIN_PASSWORD;
  const usingDefaultCredentials = !process.env["ADMIN_EMAIL"] && !process.env["ADMIN_PASSWORD"];
  return { email, password, usingDefaultCredentials };
}

function isSessionPayload(value: unknown): value is SessionPayload {
  if (!value || typeof value !== "object") return false;
  const role = "role" in value ? value.role : undefined;
  const email = "email" in value ? value.email : undefined;
  const exp = "exp" in value ? value.exp : undefined;
  return role === "admin" && typeof email === "string" && typeof exp === "number";
}

export async function signAdminToken(email: string): Promise<string> {
  const secret = await getSessionSecret();
  const payload: SessionPayload = {
    role: "admin",
    email,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export async function verifyAdminToken(token: string | undefined): Promise<{ email: string } | null> {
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
    const { email } = resolveAdminCredentials();
    if (parsed.email.toLowerCase() !== email.toLowerCase()) return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(emailInput: string, passwordInput: string): string | null {
  const { email, password } = resolveAdminCredentials();
  const okEmail = safeEqualStrings(emailInput.toLowerCase(), email.toLowerCase());
  const okPass = safeEqualStrings(passwordInput, password);
  return okEmail && okPass ? email : null;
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

function mapSupabaseLandRow(row: SupabaseLandRow): LandRecord {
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

function toCustomerSummary(raw: unknown): CustomerSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const id = "id" in raw && typeof raw.id === "string" ? raw.id : null;
  const fullName = "fullName" in raw && typeof raw.fullName === "string" ? raw.fullName : null;
  const email = "email" in raw && typeof raw.email === "string" ? raw.email : null;
  const phone = "phone" in raw && typeof raw.phone === "string" ? raw.phone : "";
  const createdAt = "createdAt" in raw && typeof raw.createdAt === "string" ? raw.createdAt : "";
  if (!id || !fullName || !email) return null;
  return { id, fullName, email, phone, createdAt };
}

export async function listDashboard(): Promise<{
  lands: LandRecord[];
  customers: CustomerSummary[];
  customerCount: number;
  leads: PropertyLead[];
  settings: BusinessSettings;
}> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const [{ data: landsData }, { data: customerRows }, { data: leadRows }, { data: settingsRow }] =
      await Promise.all([
        sb
          .from("land_submissions")
          .select("*")
          .order("created_at", { ascending: false })
          .returns<SupabaseLandRow[]>(),
        sb
          .from("customers")
          .select("id, full_name, email, phone, created_at")
          .order("created_at", { ascending: false }),
        sb.from("property_leads").select("*").order("created_at", { ascending: false }),
        sb.from("business_settings").select("*").eq("id", "default").maybeSingle(),
      ]);
    const customers: CustomerSummary[] = (customerRows ?? []).map((row) => ({
      id: String(row.id),
      fullName: String(row.full_name),
      email: String(row.email),
      phone: String(row.phone),
      createdAt: String(row.created_at),
    }));
    const leads: PropertyLead[] = (leadRows ?? []).map((row) => ({
      id: String(row.id),
      customerId: String(row.customer_id),
      customerName: String(row.customer_name),
      customerEmail: String(row.customer_email),
      customerPhone: row.customer_phone ? String(row.customer_phone) : "",
      propertyId: String(row.property_id),
      propertySlug: String(row.property_slug),
      propertyTitle: String(row.property_title),
      propertyLocation: String(row.property_location),
      propertyPrice: String(row.property_price),
      enquiryType: toEnquiryType(row.enquiry_type),
      status: toLeadStatus(row.status),
      ...(row.notes ? { notes: String(row.notes) } : {}),
      createdAt: String(row.created_at),
    }));
    const settings: BusinessSettings = settingsRow
      ? {
          businessName: String(settingsRow.business_name),
          primaryPhone: String(settingsRow.primary_phone),
          whatsappNumber: String(settingsRow.whatsapp_number),
          email: String(settingsRow.email),
          contactPersonName: String(settingsRow.contact_person_name),
          updatedAt: String(settingsRow.updated_at),
        }
      : DEFAULT_SETTINGS;
    return {
      lands: (landsData ?? []).map(mapSupabaseLandRow),
      customers,
      customerCount: customers.length,
      leads,
      settings,
    };
  }

  const store = await readStore();
  const customers = store.customers
    .map(toCustomerSummary)
    .filter((c): c is CustomerSummary => c !== null)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    lands: store.lands.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
    customers,
    customerCount: customers.length,
    leads: store.leads.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
    settings: store.settings,
  };
}

function buildUniqueSlug(title: string, existingSlugs: Set<string>): string {
  const base = slugifyTitle(title);
  if (!existingSlugs.has(base)) return base;
  let suffix = 2;
  while (existingSlugs.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

function resolveCategories(input: AdminLandInput): CategorySlug[] {
  if (input.category) return [input.category];
  for (const [typeLabel, slug] of Object.entries(landTypeToCategory)) {
    if (typeLabel === input.type) return [slug];
  }
  return ["residential-plots"];
}

function buildNewAdminRecord(
  input: AdminLandInput,
  existingSlugs: Set<string>,
  now: string,
): LandRecord {
  const cleanDescription = input.description.trim();
  const fallbackSummary =
    cleanDescription.length > 140
      ? `${cleanDescription.slice(0, 137).trimEnd()}...`
      : cleanDescription;
  const summary = input.summary && input.summary.length > 0 ? input.summary : fallbackSummary;

  return {
    id: randomUUID(),
    propertyCode: `AUR-${Math.floor(1000 + Math.random() * 9000)}`,
    slug: buildUniqueSlug(input.title, existingSlugs),
    title: input.title,
    location: input.location,
    type: input.type,
    categories: resolveCategories(input),
    price: formatCrorePrice(input.priceCrores),
    priceCrores: input.priceCrores,
    areaSqFt: input.areaSqFt,
    areaUnit: input.areaUnit,
    areaLabel: input.areaLabel || "Plot area",
    ...(input.bedrooms !== undefined && input.bedrooms > 0 ? { bedrooms: input.bedrooms } : {}),
    ...(input.bathrooms !== undefined && input.bathrooms > 0 ? { bathrooms: input.bathrooms } : {}),
    negotiable: input.negotiable,
    availabilityStatus: input.availabilityStatus,
    ...(input.mapQuery ? { mapQuery: input.mapQuery } : {}),
    ...(input.specs ? { specs: input.specs } : {}),
    ...(input.nearbyLandmarks && input.nearbyLandmarks.length > 0
      ? { nearbyLandmarks: input.nearbyLandmarks }
      : {}),
    images: input.images,
    ...(input.pattaDocument ? { pattaDocument: input.pattaDocument } : {}),
    ...(input.approvalDocument ? { approvalDocument: input.approvalDocument } : {}),
    summary,
    description: cleanDescription,
    amenities: parseAmenitiesText(input.amenitiesText),
    submittedBy: "admin",
    status: "approved",
    createdAt: now,
    updatedAt: now,
  };
}

export async function createAdminLand(input: AdminLandInput): Promise<LandRecord> {
  const now = new Date().toISOString();
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: slugRows } = await sb.from("land_submissions").select("slug");
    const existingSlugs = new Set((slugRows ?? []).map((r) => String(r.slug)));
    const record = buildNewAdminRecord(input, existingSlugs, now);
    const { error } = await sb.from("land_submissions").insert({
      id: record.id,
      property_code: record.propertyCode ?? null,
      slug: record.slug,
      title: record.title,
      location: record.location,
      property_type: record.type,
      categories: record.categories,
      price: record.price,
      price_crores: record.priceCrores,
      area_sq_ft: record.areaSqFt,
      area_unit: record.areaUnit ?? "sq.ft",
      area_label: record.areaLabel,
      bedrooms: record.bedrooms ?? null,
      bathrooms: record.bathrooms ?? null,
      negotiable: record.negotiable ?? true,
      availability_status: record.availabilityStatus ?? "Available",
      map_query: record.mapQuery ?? null,
      specs: record.specs ?? {},
      nearby_landmarks: record.nearbyLandmarks ?? [],
      images: record.images,
      ...(record.pattaDocument ? { patta_document: record.pattaDocument } : {}),
      ...(record.approvalDocument ? { approval_document: record.approvalDocument } : {}),
      summary: record.summary,
      description: record.description,
      amenities: record.amenities,
      submitted_by: "admin",
      status: "approved",
      admin_note: "",
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) throw new Error(error.message);
    return record;
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const existingSlugs = new Set(store.lands.map((l) => l.slug));
    const record = buildNewAdminRecord(input, existingSlugs, now);
    store.lands.unshift(record);
    await writeStore(store);
    return record;
  });
}

export async function updateLand(input: AdminUpdateLandInput): Promise<LandRecord | null> {
  const updatedAt = new Date().toISOString();
  const cleanDescription = input.description.trim();
  const fallbackSummary =
    cleanDescription.length > 140
      ? `${cleanDescription.slice(0, 137).trimEnd()}...`
      : cleanDescription;
  const summary = input.summary && input.summary.length > 0 ? input.summary : fallbackSummary;
  const categories = resolveCategories(input);
  const price = formatCrorePrice(input.priceCrores);
  const amenities = parseAmenitiesText(input.amenitiesText);
  const areaLabel = input.areaLabel || "Plot area";

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("land_submissions")
      .update({
        title: input.title,
        location: input.location,
        property_type: input.type,
        categories,
        price,
        price_crores: input.priceCrores,
        area_sq_ft: input.areaSqFt,
        area_unit: input.areaUnit,
        area_label: areaLabel,
        bedrooms: input.bedrooms ?? null,
        bathrooms: input.bathrooms ?? null,
        negotiable: input.negotiable,
        availability_status: input.availabilityStatus,
        map_query: input.mapQuery ?? null,
        specs: input.specs ?? {},
        nearby_landmarks: input.nearbyLandmarks ?? [],
        images: input.images,
        patta_document: input.pattaDocument ?? null,
        approval_document: input.approvalDocument ?? null,
        summary,
        description: cleanDescription,
        amenities,
        updated_at: updatedAt,
      })
      .eq("id", input.id)
      .select("*")
      .maybeSingle<SupabaseLandRow>();
    if (error || !data) return null;
    return mapSupabaseLandRow(data);
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const idx = store.lands.findIndex((l) => l.id === input.id);
    if (idx === -1) return null;
    const existing = store.lands[idx];
    if (!existing) return null;

    const updated: LandRecord = {
      ...existing,
      title: input.title,
      location: input.location,
      type: input.type,
      categories,
      price,
      priceCrores: input.priceCrores,
      areaSqFt: input.areaSqFt,
      areaUnit: input.areaUnit,
      areaLabel,
      ...(input.bedrooms !== undefined && input.bedrooms > 0 ? { bedrooms: input.bedrooms } : {}),
      ...(input.bathrooms !== undefined && input.bathrooms > 0 ? { bathrooms: input.bathrooms } : {}),
      negotiable: input.negotiable,
      availabilityStatus: input.availabilityStatus,
      ...(input.mapQuery ? { mapQuery: input.mapQuery } : {}),
      ...(input.specs ? { specs: input.specs } : {}),
      ...(input.nearbyLandmarks ? { nearbyLandmarks: input.nearbyLandmarks } : {}),
      images: input.images,
      pattaDocument: input.pattaDocument,
      approvalDocument: input.approvalDocument,
      summary,
      description: cleanDescription,
      amenities,
      updatedAt,
    };
    store.lands[idx] = updated;
    await writeStore(store);
    return updated;
  });
}

export async function reviewLand(input: AdminReviewInput): Promise<LandRecord | null> {
  const updatedAt = new Date().toISOString();
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("land_submissions")
      .update({
        status: input.decision,
        ...(input.adminNote !== undefined ? { admin_note: input.adminNote } : {}),
        updated_at: updatedAt,
      })
      .eq("id", input.id)
      .select("*")
      .maybeSingle<SupabaseLandRow>();
    if (error || !data) return null;
    return mapSupabaseLandRow(data);
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const idx = store.lands.findIndex((l) => l.id === input.id);
    if (idx === -1) return null;
    const existing = store.lands[idx];
    if (!existing) return null;
    const updated: LandRecord = {
      ...existing,
      status: input.decision,
      ...(input.adminNote !== undefined ? { adminNote: input.adminNote } : {}),
      updatedAt,
    };
    store.lands[idx] = updated;
    await writeStore(store);
    return updated;
  });
}

export async function deleteLand(id: string): Promise<boolean> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { error } = await sb.from("land_submissions").delete().eq("id", id);
    return !error;
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const before = store.lands.length;
    store.lands = store.lands.filter((l) => l.id !== id);
    if (store.lands.length === before) return false;
    await writeStore(store);
    return true;
  });
}
