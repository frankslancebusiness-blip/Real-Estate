import type { EnquiryInput } from "./enquiry";
import type { HomeLoanApplicationInput } from "./home-loan";
import type {
  CustomerAccount,
  LandRecord,
  PropertyLeadInput,
  PublicBusinessContact,
} from "./land-portal";
import { properties, type Property } from "./properties";
import type { SellerInput } from "./seller";

async function postJsonRaw(url: string, body: unknown): Promise<unknown> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object");
}

function isProperty(value: unknown): value is Property {
  if (!isObjectRecord(value)) return false;
  return (
    typeof value["slug"] === "string" &&
    typeof value["title"] === "string" &&
    typeof value["location"] === "string" &&
    typeof value["type"] === "string" &&
    typeof value["price"] === "string" &&
    typeof value["image"] === "string" &&
    typeof value["areaSqFt"] === "number" &&
    Array.isArray(value["categories"])
  );
}

export async function fetchPublicProperties(): Promise<Property[]> {
  try {
    const res = await fetch("/api/properties");
    if (!res.ok) return properties;
    const raw: unknown = await res.json();
    if (isObjectRecord(raw) && Array.isArray(raw["items"])) {
      const serverItems = raw["items"].filter(isProperty);
      const seen = new Set(serverItems.map((p) => p.slug));
      return [...serverItems, ...properties.filter((p) => !seen.has(p.slug))];
    }
    return properties;
  } catch {
    return properties;
  }
}

export async function fetchPublicPropertyBySlug(slug: string): Promise<Property | undefined> {
  try {
    const res = await fetch(`/api/properties/${encodeURIComponent(slug)}`);
    if (!res.ok) {
      return properties.find((p) => p.slug === slug);
    }
    const raw: unknown = await res.json();
    if (isObjectRecord(raw) && isProperty(raw["property"])) {
      return raw["property"];
    }
    return undefined;
  } catch {
    return properties.find((p) => p.slug === slug);
  }
}

function isCustomerAccount(value: unknown): value is CustomerAccount {
  if (!isObjectRecord(value)) return false;
  return (
    typeof value["id"] === "string" &&
    typeof value["fullName"] === "string" &&
    typeof value["email"] === "string" &&
    typeof value["phone"] === "string"
  );
}

function isLandRecord(value: unknown): value is LandRecord {
  if (!isObjectRecord(value)) return false;
  return (
    typeof value["id"] === "string" &&
    typeof value["slug"] === "string" &&
    typeof value["title"] === "string" &&
    typeof value["status"] === "string"
  );
}

function isPublicBusinessContact(value: unknown): value is PublicBusinessContact {
  if (!isObjectRecord(value)) return false;
  return (
    typeof value["businessName"] === "string" &&
    typeof value["primaryPhone"] === "string" &&
    typeof value["phoneHref"] === "string" &&
    typeof value["whatsappNumber"] === "string" &&
    typeof value["email"] === "string" &&
    typeof value["contactPersonName"] === "string"
  );
}

export async function fetchCustomerPortalState(): Promise<{
  customer: CustomerAccount | null;
  lands: LandRecord[];
}> {
  const res = await fetch("/api/customer/state");
  if (!res.ok) return { customer: null, lands: [] };
  const raw: unknown = await res.json();
  if (!isObjectRecord(raw)) return { customer: null, lands: [] };
  const customer = isCustomerAccount(raw["customer"]) ? raw["customer"] : null;
  const lands = Array.isArray(raw["lands"]) ? raw["lands"].filter(isLandRecord) : [];
  return { customer, lands };
}

export async function registerCustomerApi(data: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ ok: true; customer: CustomerAccount } | { ok: false; error: string }> {
  const raw = await postJsonRaw("/api/customer/register", data);
  if (isObjectRecord(raw) && raw["ok"] === true && isCustomerAccount(raw["customer"])) {
    return { ok: true, customer: raw["customer"] };
  }
  const error =
    isObjectRecord(raw) && typeof raw["error"] === "string"
      ? raw["error"]
      : "Could not create account.";
  return { ok: false, error };
}

export async function loginCustomerApi(data: {
  email: string;
  password: string;
}): Promise<{ ok: true; customer: CustomerAccount } | { ok: false; error: string }> {
  const raw = await postJsonRaw("/api/customer/login", data);
  if (isObjectRecord(raw) && raw["ok"] === true && isCustomerAccount(raw["customer"])) {
    return { ok: true, customer: raw["customer"] };
  }
  const error =
    isObjectRecord(raw) && typeof raw["error"] === "string"
      ? raw["error"]
      : "Incorrect email or password.";
  return { ok: false, error };
}

export async function loginWithPhoneApi(data: {
  phone: string;
  fullName?: string;
}): Promise<{ ok: true; customer: CustomerAccount } | { ok: false; error: string }> {
  const raw = await postJsonRaw("/api/customer/phone-login", data);
  if (isObjectRecord(raw) && raw["ok"] === true && isCustomerAccount(raw["customer"])) {
    return { ok: true, customer: raw["customer"] };
  }
  const error =
    isObjectRecord(raw) && typeof raw["error"] === "string"
      ? raw["error"]
      : "Could not verify your mobile number.";
  return { ok: false, error };
}

export async function logoutCustomerApi(): Promise<{ ok: true }> {
  await postJsonRaw("/api/customer/logout", {});
  return { ok: true };
}

export async function submitCustomerLandApi(
  data: unknown,
): Promise<{ ok: true; land: LandRecord } | { ok: false; error: string }> {
  const raw = await postJsonRaw("/api/customer/lands", data);
  if (isObjectRecord(raw) && raw["ok"] === true && isLandRecord(raw["land"])) {
    return { ok: true, land: raw["land"] };
  }
  const error =
    isObjectRecord(raw) && typeof raw["error"] === "string"
      ? raw["error"]
      : "Could not save land details.";
  return { ok: false, error };
}

export async function fetchProtectedContactState(accessToken?: string): Promise<{
  authenticated: boolean;
  customer: CustomerAccount | null;
  contact: PublicBusinessContact | null;
}> {
  const raw = await postJsonRaw("/api/contact/state", { accessToken });
  if (!isObjectRecord(raw)) {
    return { authenticated: false, customer: null, contact: null };
  }
  return {
    authenticated: raw["authenticated"] === true,
    customer: isCustomerAccount(raw["customer"]) ? raw["customer"] : null,
    contact: isPublicBusinessContact(raw["contact"]) ? raw["contact"] : null,
  };
}

export async function recordPropertyLeadApi(
  data: PropertyLeadInput & { accessToken?: string },
): Promise<
  | { ok: true; deduplicated: boolean; leadId: string; contact: PublicBusinessContact }
  | { ok: false; error: string }
> {
  const raw = await postJsonRaw("/api/contact/lead", data);
  if (isObjectRecord(raw) && raw["ok"] === true && isPublicBusinessContact(raw["contact"])) {
    return {
      ok: true,
      deduplicated: raw["deduplicated"] === true,
      leadId: typeof raw["leadId"] === "string" ? raw["leadId"] : "",
      contact: raw["contact"],
    };
  }
  const error =
    isObjectRecord(raw) && typeof raw["error"] === "string"
      ? raw["error"]
      : "Please sign in to unlock contact details.";
  return { ok: false, error };
}

export async function submitEnquiryApi(data: EnquiryInput): Promise<{ ok: boolean }> {
  const raw = await postJsonRaw("/api/enquiries", data);
  return { ok: isObjectRecord(raw) && raw["ok"] === true };
}

export async function submitSellerApi(data: SellerInput): Promise<{ ok: boolean }> {
  const raw = await postJsonRaw("/api/seller", data);
  return { ok: isObjectRecord(raw) && raw["ok"] === true };
}

export async function submitHomeLoanApi(
  data: HomeLoanApplicationInput,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const raw = await postJsonRaw("/api/home-loan", data);
  if (isObjectRecord(raw) && raw["ok"] === true) {
    return { ok: true, id: typeof raw["id"] === "string" ? raw["id"] : "" };
  }
  const error =
    isObjectRecord(raw) && typeof raw["error"] === "string"
      ? raw["error"]
      : "Could not submit your home loan application enquiry.";
  return { ok: false, error };
}
