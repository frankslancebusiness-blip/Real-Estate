import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  leadStatusValues,
  MAX_IMAGES_PER_LISTING,
  validateDocumentFile,
  validateImageFile,
  type AdminLeadUpdateInput,
  type AdminSettingsInput,
  type BusinessSettings,
  type LandDocumentAttachment,
  type LandRecord,
  type LeadEnquiryType,
  type LeadStatus,
  type PropertyLead,
} from "../src/types";

const SUPABASE_BUCKET = process.env["SUPABASE_LAND_BUCKET"] ?? "land-images";
const extensionToMime: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  pdf: "application/pdf",
};

export const DATA_DIR = path.resolve(
  process.env["PORTAL_DATA_DIR"] ?? path.resolve(process.cwd(), "..", ".data"),
);
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
export const STORE_PATH = path.join(DATA_DIR, "land-portal.json");
export const SECRET_PATH = path.join(DATA_DIR, ".session-secret");

export const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: "Aurelle Estates",
  primaryPhone: "+91 80 4567 8900",
  whatsappNumber: "918045678900",
  email: "hello@aurelleestates.com",
  contactPersonName: "Senior Advisory Desk",
  updatedAt: "2026-12-30T00:00:00.000Z",
};

export type PortalStore = {
  customers: unknown[];
  lands: LandRecord[];
  leads: PropertyLead[];
  settings: BusinessSettings;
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

export async function ensureDirs() {
  await mkdir(UPLOADS_DIR, { recursive: true });
}

function readStringField(obj: object, key: string, fallback: string): string {
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return desc && typeof desc.value === "string" && desc.value.trim() ? desc.value.trim() : fallback;
}

function normalizeSettings(raw: unknown): BusinessSettings {
  if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
  return {
    businessName: readStringField(raw, "businessName", DEFAULT_SETTINGS.businessName),
    primaryPhone: readStringField(raw, "primaryPhone", DEFAULT_SETTINGS.primaryPhone),
    whatsappNumber: readStringField(raw, "whatsappNumber", DEFAULT_SETTINGS.whatsappNumber),
    email: readStringField(raw, "email", DEFAULT_SETTINGS.email),
    contactPersonName: readStringField(raw, "contactPersonName", DEFAULT_SETTINGS.contactPersonName),
    updatedAt: readStringField(raw, "updatedAt", DEFAULT_SETTINGS.updatedAt),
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
        "settings" in parsed ? normalizeSettings(parsed.settings) : DEFAULT_SETTINGS;
      return { customers, lands, leads, settings };
    }
    return { customers: [], lands: [], leads: [], settings: DEFAULT_SETTINGS };
  } catch {
    const empty: PortalStore = { customers: [], lands: [], leads: [], settings: DEFAULT_SETTINGS };
    await writeFile(STORE_PATH, JSON.stringify(empty, null, 2), "utf8");
    return empty;
  }
}

export async function writeStore(store: PortalStore): Promise<void> {
  await ensureDirs();
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

export function toEnquiryType(value: unknown): LeadEnquiryType {
  if (
    value === "Contact Request" ||
    value === "Phone Number Viewed" ||
    value === "WhatsApp Enquiry" ||
    value === "Site Visit Request"
  ) {
    return value;
  }
  return "Contact Request";
}

export function toLeadStatus(value: unknown): LeadStatus {
  return leadStatusValues.find((s) => s === value) ?? "New";
}

export async function updateBusinessSettings(input: AdminSettingsInput): Promise<BusinessSettings> {
  const updatedAt = new Date().toISOString();
  const next: BusinessSettings = {
    businessName: input.businessName,
    primaryPhone: input.primaryPhone,
    whatsappNumber: input.whatsappNumber.replace(/[^\d]/g, ""),
    email: input.email,
    contactPersonName: input.contactPersonName,
    updatedAt,
  };

  const sb = getSupabaseServerClient();
  if (sb) {
    const { error } = await sb.from("business_settings").upsert({
      id: "default",
      business_name: next.businessName,
      primary_phone: next.primaryPhone,
      whatsapp_number: next.whatsappNumber,
      email: next.email,
      contact_person_name: next.contactPersonName,
      updated_at: updatedAt,
    });
    if (error) throw new Error(error.message);
    return next;
  }

  return withStoreLock(async () => {
    const store = await readStore();
    store.settings = next;
    await writeStore(store);
    return next;
  });
}

export async function updatePropertyLead(input: AdminLeadUpdateInput): Promise<PropertyLead | null> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("property_leads")
      .update({
        status: input.status,
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      })
      .eq("id", input.id)
      .select("*")
      .maybeSingle();
    if (error || !data) return null;
    return {
      id: String(data.id),
      customerId: String(data.customer_id),
      customerName: String(data.customer_name),
      customerEmail: String(data.customer_email),
      customerPhone: data.customer_phone ? String(data.customer_phone) : "",
      propertyId: String(data.property_id),
      propertySlug: String(data.property_slug),
      propertyTitle: String(data.property_title),
      propertyLocation: String(data.property_location),
      propertyPrice: String(data.property_price),
      enquiryType: toEnquiryType(data.enquiry_type),
      status: toLeadStatus(data.status),
      ...(data.notes ? { notes: String(data.notes) } : {}),
      createdAt: String(data.created_at),
    };
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const idx = store.leads.findIndex((l) => l.id === input.id);
    if (idx === -1) return null;
    const existing = store.leads[idx];
    if (!existing) return null;
    const updated: PropertyLead = {
      ...existing,
      status: input.status,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
    };
    store.leads[idx] = updated;
    await writeStore(store);
    return updated;
  });
}

export async function saveAdminImages(
  files: File[],
): Promise<{ ok: true; urls: string[] } | { ok: false; error: string; status: number }> {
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
      const objectPath = `admin/${randomUUID()}.${ext}`;
      const bytes = Buffer.from(await file.arrayBuffer());
      const { error } = await sb.storage
        .from(SUPABASE_BUCKET)
        .upload(objectPath, bytes, { contentType: file.type, upsert: false });
      if (error) {
        return { ok: false, error: "Cloud image upload failed.", status: 500 };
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

export async function saveAdminDocument(
  file: File,
): Promise<{ ok: true; document: LandDocumentAttachment } | { ok: false; error: string; status: number }> {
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
      return { ok: false, error: "Cloud document upload failed.", status: 500 };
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

export async function readAdminUploadedImage(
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
