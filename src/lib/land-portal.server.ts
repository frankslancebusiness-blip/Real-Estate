import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { CURATED_SLUGS } from "./curated-slugs";
import type { CategorySlug, Property } from "./properties";
import {
  formatCrorePrice,
  landRecordToProperty,
  landTypeToCategory,
  MAX_IMAGES_PER_LISTING,
  parseAmenitiesText,
  slugifyTitle,
  validateDocumentFile,
  validateImageFile,
  type CustomerAccount,
  type CustomerLoginInput,
  type CustomerRegisterInput,
  type LandDocumentAttachment,
  type LandRecord,
  type LandSubmissionInput,
} from "./land-portal";
import {
  ensureDirs,
  getSupabaseServerClient,
  hashPassword,
  mapSupabaseLandRow,
  readStore,
  SESSION_MAX_AGE_SECONDS,
  signToken,
  SUPABASE_BUCKET,
  UPLOADS_DIR,
  verifyPassword,
  verifyToken,
  withStoreLock,
  writeStore,
  type StoredCustomer,
  type SupabaseCustomerRow,
  type SupabaseLandRow,
} from "./portal-storage.server";

export const CUSTOMER_COOKIE = "aurelle_customer_session";

const extensionToMime: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  pdf: "application/pdf",
};

function toPublicCustomer(customer: StoredCustomer): CustomerAccount {
  return {
    id: customer.id,
    fullName: customer.fullName,
    email: customer.email,
    phone: customer.phone,
    createdAt: customer.createdAt,
  };
}

export function buildCustomerCookieHeader(value: string, maxAge: number): string {
  const secure = process.env["NODE_ENV"] === "production" ? "; Secure" : "";
  return `${CUSTOMER_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function parseCookieToken(cookieHeader: string | undefined): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === CUSTOMER_COOKIE) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export async function getCustomerSession(
  cookieHeader: string | undefined,
): Promise<CustomerAccount | null> {
  const token = parseCookieToken(cookieHeader);
  const payload = await verifyToken(token);
  if (!payload) return null;

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("customers")
      .select("id, full_name, email, phone, created_at")
      .eq("id", payload.sub)
      .maybeSingle();
    if (!data) return null;
    return {
      id: String(data.id),
      fullName: String(data.full_name),
      email: String(data.email),
      phone: String(data.phone),
      createdAt: String(data.created_at),
    };
  }

  const store = await readStore();
  const customer = store.customers.find((c) => c.id === payload.sub);
  return customer ? toPublicCustomer(customer) : null;
}

export async function registerCustomer(
  input: CustomerRegisterInput,
): Promise<
  | { ok: true; customer: CustomerAccount; setCookie: string }
  | { ok: false; error: string }
> {
  const normalizedEmail = input.email.toLowerCase();
  const passwordHash = hashPassword(input.password);
  const id = randomUUID();
  const createdAt = new Date().toISOString();

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: existing } = await sb
      .from("customers")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();
    if (existing) {
      return { ok: false, error: "An account with this email already exists. Please sign in." };
    }
    const { error } = await sb.from("customers").insert({
      id,
      full_name: input.fullName,
      email: normalizedEmail,
      phone: input.phone,
      password_hash: passwordHash,
      created_at: createdAt,
    });
    if (error) {
      return { ok: false, error: "Could not create account. Please try again." };
    }
    const token = await signToken({
      role: "customer",
      sub: id,
      email: normalizedEmail,
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    return {
      ok: true,
      customer: { id, fullName: input.fullName, email: normalizedEmail, phone: input.phone, createdAt },
      setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
    };
  }

  return withStoreLock(async () => {
    const store = await readStore();
    if (store.customers.some((c) => c.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: "An account with this email already exists. Please sign in." };
    }

    const customer: StoredCustomer = {
      id,
      fullName: input.fullName,
      email: normalizedEmail,
      phone: input.phone,
      passwordHash,
      createdAt,
    };

    store.customers.push(customer);
    await writeStore(store);

    const token = await signToken({
      role: "customer",
      sub: customer.id,
      email: customer.email,
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    return {
      ok: true,
      customer: toPublicCustomer(customer),
      setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
    };
  });
}

export async function loginCustomer(
  input: CustomerLoginInput,
): Promise<
  | { ok: true; customer: CustomerAccount; setCookie: string }
  | { ok: false; error: string }
> {
  const normalizedEmail = input.email.toLowerCase();

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("customers")
      .select("id, full_name, email, phone, password_hash, created_at")
      .eq("email", normalizedEmail)
      .maybeSingle<SupabaseCustomerRow>();
    if (!data || !verifyPassword(input.password, data.password_hash)) {
      return { ok: false, error: "Incorrect email or password." };
    }
    const token = await signToken({
      role: "customer",
      sub: data.id,
      email: data.email,
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    return {
      ok: true,
      customer: {
        id: data.id,
        fullName: data.full_name,
        email: data.email,
        phone: data.phone,
        createdAt: data.created_at,
      },
      setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
    };
  }

  const store = await readStore();
  const customer = store.customers.find((c) => c.email.toLowerCase() === normalizedEmail);
  if (!customer || !verifyPassword(input.password, customer.passwordHash)) {
    return { ok: false, error: "Incorrect email or password." };
  }

  const token = await signToken({
    role: "customer",
    sub: customer.id,
    email: customer.email,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  });
  return {
    ok: true,
    customer: toPublicCustomer(customer),
    setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
  };
}

function buildUniqueSlug(title: string, existingSlugs: Set<string>): string {
  const base = slugifyTitle(title);
  if (!existingSlugs.has(base)) return base;
  let suffix = 2;
  while (existingSlugs.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

function resolveCategories(input: LandSubmissionInput): CategorySlug[] {
  if (input.category) return [input.category];
  for (const [typeLabel, slug] of Object.entries(landTypeToCategory)) {
    if (typeLabel === input.type) return [slug];
  }
  return ["residential-plots"];
}

function buildCustomerLandRecord(
  input: LandSubmissionInput,
  existingSlugs: Set<string>,
  customer: CustomerAccount,
): LandRecord {
  const now = new Date().toISOString();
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
    ...(input.bathrooms !== undefined && input.bathrooms > 0
      ? { bathrooms: input.bathrooms }
      : {}),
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
    submittedBy: "customer",
    customerId: customer.id,
    customerName: customer.fullName,
    customerPhone: customer.phone,
    customerEmail: customer.email,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
}

export async function submitCustomerLand(
  cookieHeader: string | undefined,
  input: LandSubmissionInput,
): Promise<{ ok: true; land: LandRecord } | { ok: false; error: string }> {
  const customer = await getCustomerSession(cookieHeader);
  if (!customer) {
    return { ok: false, error: "Please sign in to post your land details." };
  }

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: existingRows } = await sb.from("land_submissions").select("slug");
    const existingSlugs = new Set([
      ...CURATED_SLUGS,
      ...(existingRows ?? []).map((r) => String(r.slug)),
    ]);
    const record = buildCustomerLandRecord(input, existingSlugs, customer);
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
      submitted_by: "customer",
      customer_id: customer.id,
      customer_name: customer.fullName,
      customer_phone: customer.phone,
      customer_email: customer.email,
      status: "pending",
      admin_note: "",
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) {
      return { ok: false, error: "Could not save your land details. Please try again." };
    }
    return { ok: true, land: record };
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const existingSlugs = new Set([
      ...CURATED_SLUGS,
      ...store.lands.map((l) => l.slug),
    ]);
    const record = buildCustomerLandRecord(input, existingSlugs, customer);
    store.lands.unshift(record);
    await writeStore(store);
    return { ok: true, land: record };
  });
}

export async function listCustomerLands(cookieHeader: string | undefined): Promise<LandRecord[]> {
  const customer = await getCustomerSession(cookieHeader);
  if (!customer) return [];

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("land_submissions")
      .select("*")
      .eq("customer_id", customer.id)
      .order("created_at", { ascending: false })
      .returns<SupabaseLandRow[]>();
    return (data ?? []).map(mapSupabaseLandRow);
  }

  const store = await readStore();
  return store.lands
    .filter((l) => l.customerId === customer.id)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listApprovedProperties(): Promise<Property[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("land_submissions")
      .select("*")
      .eq("status", "approved")
      .order("updated_at", { ascending: false })
      .returns<SupabaseLandRow[]>();
    return (data ?? []).map(mapSupabaseLandRow).map(landRecordToProperty);
  }

  const store = await readStore();
  return store.lands
    .filter((l) => l.status === "approved")
    .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(landRecordToProperty);
}

export async function getPublicPropertyBySlug(slug: string): Promise<Property | undefined> {
  const all = await listApprovedProperties();
  return all.find((p) => p.slug === slug);
}

export async function saveUploadedImages(
  cookieHeader: string | undefined,
  files: File[],
): Promise<{ ok: true; urls: string[] } | { ok: false; error: string; status: number }> {
  const customer = await getCustomerSession(cookieHeader);
  if (!customer) {
    return { ok: false, error: "Please sign in before uploading images.", status: 401 };
  }
  if (files.length === 0) {
    return { ok: false, error: "Please select at least one image file.", status: 400 };
  }
  if (files.length > MAX_IMAGES_PER_LISTING) {
    return {
      ok: false,
      error: `You can upload up to ${MAX_IMAGES_PER_LISTING} images at once.`,
      status: 400,
    };
  }

  const validated: Array<{ file: File; ext: string }> = [];
  for (const file of files) {
    const check = validateImageFile(file);
    if (!check.ok) {
      return { ok: false, error: check.error, status: 400 };
    }
    validated.push({ file, ext: check.ext });
  }

  const sb = getSupabaseServerClient();
  if (sb) {
    const urls: string[] = [];
    for (const { file, ext } of validated) {
      const objectPath = `customer/${randomUUID()}.${ext}`;
      const bytes = Buffer.from(await file.arrayBuffer());
      const { error } = await sb.storage
        .from(SUPABASE_BUCKET)
        .upload(objectPath, bytes, { contentType: file.type, upsert: false });
      if (error) {
        return { ok: false, error: "Failed to upload image to cloud storage.", status: 500 };
      }
      const { data: urlData } = sb.storage.from(SUPABASE_BUCKET).getPublicUrl(objectPath);
      urls.push(urlData.publicUrl);
    }
    return { ok: true, urls };
  }

  await ensureDirs();
  const urls: string[] = [];
  for (const { file, ext } of validated) {
    const filename = `${randomUUID()}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(UPLOADS_DIR, filename), bytes);
    urls.push(`/api/uploads/${filename}`);
  }

  return { ok: true, urls };
}

export async function saveUploadedDocument(
  cookieHeader: string | undefined,
  file: File,
): Promise<
  | { ok: true; document: LandDocumentAttachment }
  | { ok: false; error: string; status: number }
> {
  const customer = await getCustomerSession(cookieHeader);
  if (!customer) {
    return { ok: false, error: "Please sign in before uploading documents.", status: 401 };
  }
  const check = validateDocumentFile(file);
  if (!check.ok) {
    return { ok: false, error: check.error, status: 400 };
  }
  const sb = getSupabaseServerClient();
  if (sb) {
    const objectPath = `documents/${randomUUID()}.${check.ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const contentType = extensionToMime[check.ext] ?? file.type;
    const { error } = await sb.storage
      .from(SUPABASE_BUCKET)
      .upload(objectPath, bytes, { contentType, upsert: false });
    if (error) {
      return { ok: false, error: "Failed to upload document to cloud storage.", status: 500 };
    }
    const { data: urlData } = sb.storage.from(SUPABASE_BUCKET).getPublicUrl(objectPath);
    return { ok: true, document: { url: urlData.publicUrl, name: file.name } };
  }

  await ensureDirs();
  const filename = `${randomUUID()}.${check.ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOADS_DIR, filename), bytes);
  return { ok: true, document: { url: `/api/uploads/${filename}`, name: file.name } };
}

export async function readUploadedImage(
  name: string,
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const match = /^([a-f0-9-]+)\.(jpg|jpeg|png|webp|avif|pdf)$/i.exec(name);
  const ext = match?.[2]?.toLowerCase();
  if (!match || !ext) return null;

  const contentType = extensionToMime[ext];
  if (!contentType) return null;

  try {
    const buffer = await readFile(path.join(UPLOADS_DIR, name));
    return { buffer, contentType };
  } catch {
    return null;
  }
}
