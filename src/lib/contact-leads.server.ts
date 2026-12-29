import { randomUUID } from "node:crypto";
import type {
  BusinessSettings,
  CustomerAccount,
  PropertyLead,
  PropertyLeadInput,
  PublicBusinessContact,
} from "./land-portal";
import { getCustomerSession } from "./land-portal.server";
import {
  DEFAULT_BUSINESS_SETTINGS,
  getSupabaseServerClient,
  readStore,
  withStoreLock,
  writeStore,
} from "./portal-storage.server";

function toPublicBusinessContact(settings: BusinessSettings): PublicBusinessContact {
  const cleanPhone = settings.primaryPhone.replace(/[^\d+]/g, "");
  return {
    businessName: settings.businessName,
    primaryPhone: settings.primaryPhone,
    phoneHref: `tel:${cleanPhone}`,
    whatsappNumber: settings.whatsappNumber.replace(/[^\d]/g, ""),
    email: settings.email,
    contactPersonName: settings.contactPersonName,
  };
}

async function resolveBusinessSettings(): Promise<BusinessSettings> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data } = await sb
      .from("business_settings")
      .select("business_name, primary_phone, whatsapp_number, email, contact_person_name, updated_at")
      .eq("id", "default")
      .maybeSingle();
    if (data) {
      return {
        businessName: String(data.business_name),
        primaryPhone: String(data.primary_phone),
        whatsappNumber: String(data.whatsapp_number),
        email: String(data.email),
        contactPersonName: String(data.contact_person_name),
        updatedAt: String(data.updated_at),
      };
    }
  }
  const store = await readStore();
  return store.settings;
}

export async function resolveCustomerIdentity(
  cookieHeader: string | undefined,
  accessToken?: string,
): Promise<CustomerAccount | null> {
  const sessionCustomer = await getCustomerSession(cookieHeader);
  if (sessionCustomer) return sessionCustomer;

  if (!accessToken) return null;
  const sb = getSupabaseServerClient();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser(accessToken);
  if (error || !data.user || !data.user.email) return null;
  const metaName =
    data.user.user_metadata && typeof data.user.user_metadata["full_name"] === "string"
      ? data.user.user_metadata["full_name"]
      : (data.user.email.split("@")[0] ?? "Customer");
  const metaPhone =
    data.user.user_metadata && typeof data.user.user_metadata["phone"] === "string"
      ? data.user.user_metadata["phone"]
      : "";
  return {
    id: data.user.id,
    fullName: metaName,
    email: data.user.email,
    phone: data.user.phone || metaPhone,
    createdAt: data.user.created_at,
  };
}

export async function getProtectedContactState(
  cookieHeader: string | undefined,
  accessToken?: string,
): Promise<{
  authenticated: boolean;
  customer: CustomerAccount | null;
  contact: PublicBusinessContact | null;
}> {
  const customer = await resolveCustomerIdentity(cookieHeader, accessToken);
  if (!customer) {
    return { authenticated: false, customer: null, contact: null };
  }
  const settings = await resolveBusinessSettings();
  return {
    authenticated: true,
    customer,
    contact: toPublicBusinessContact(settings),
  };
}

export async function recordPropertyLead(
  cookieHeader: string | undefined,
  input: PropertyLeadInput,
  accessToken?: string,
): Promise<
  | { ok: true; deduplicated: boolean; leadId: string; contact: PublicBusinessContact }
  | { ok: false; error: string }
> {
  const customer = await resolveCustomerIdentity(cookieHeader, accessToken);
  if (!customer) {
    return { ok: false, error: "Please sign in to unlock contact details." };
  }

  const settings = await resolveBusinessSettings();
  const contact = toPublicBusinessContact(settings);
  const cutoffIso = new Date(Date.now() - 30 * 60 * 1000).toISOString();

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: recent } = await sb
      .from("property_leads")
      .select("id")
      .eq("customer_id", customer.id)
      .eq("property_slug", input.propertySlug)
      .eq("enquiry_type", input.enquiryType)
      .gte("created_at", cutoffIso)
      .limit(1);
    if (recent && recent.length > 0 && recent[0]) {
      return { ok: true, deduplicated: true, leadId: String(recent[0].id), contact };
    }

    const newId = randomUUID();
    const { error } = await sb.from("property_leads").insert({
      id: newId,
      customer_id: customer.id,
      customer_name: customer.fullName,
      customer_email: customer.email,
      customer_phone: customer.phone || null,
      property_id: input.propertyId,
      property_slug: input.propertySlug,
      property_title: input.propertyTitle,
      property_location: input.propertyLocation,
      property_price: input.propertyPrice,
      enquiry_type: input.enquiryType,
      status: "New",
      notes: input.notes ?? null,
    });
    if (error) {
      return { ok: false, error: "Could not record enquiry. Please try again." };
    }
    return { ok: true, deduplicated: false, leadId: newId, contact };
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const existing = store.leads.find(
      (lead) =>
        lead.customerId === customer.id &&
        lead.propertySlug === input.propertySlug &&
        lead.enquiryType === input.enquiryType &&
        lead.createdAt >= cutoffIso,
    );
    if (existing) {
      return { ok: true, deduplicated: true, leadId: existing.id, contact };
    }

    const lead: PropertyLead = {
      id: randomUUID(),
      customerId: customer.id,
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      propertyId: input.propertyId,
      propertySlug: input.propertySlug,
      propertyTitle: input.propertyTitle,
      propertyLocation: input.propertyLocation,
      propertyPrice: input.propertyPrice,
      enquiryType: input.enquiryType,
      status: "New",
      ...(input.notes ? { notes: input.notes } : {}),
      createdAt: new Date().toISOString(),
    };
    store.leads.unshift(lead);
    if (!store.settings) store.settings = DEFAULT_BUSINESS_SETTINGS;
    await writeStore(store);
    return { ok: true, deduplicated: false, leadId: lead.id, contact };
  });
}
