import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { EnquiryInput } from "./enquiry";
import { notifyOwner } from "./notify.server";
import { DATA_DIR, ensureDirs, getSupabaseServerClient } from "./portal-storage.server";

const ENQUIRY_STORE_PATH = path.join(DATA_DIR, "enquiries.json");

export async function saveEnquiry(data: EnquiryInput): Promise<{ ok: boolean }> {
  const id = randomUUID();
  const sb = getSupabaseServerClient();

  if (sb) {
    const { error } = await sb.from("enquiries").insert({
      id,
      full_name: data.fullName,
      phone: data.phone,
      email: data.email,
      interest: data.interest,
      property_type: data.propertyType,
      preferred_location: data.preferredLocation,
      budget_range: data.budgetRange,
      message: data.message,
      source_page: data.sourcePage,
    });
    if (error) {
      console.error("enquiry insert failed", error.message);
      return { ok: false };
    }
  } else {
    await ensureDirs();
    let existing: Array<EnquiryInput & { id: string; createdAt: string }> = [];
    try {
      const raw = await readFile(ENQUIRY_STORE_PATH, "utf8");
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
    existing.unshift({ ...data, id, createdAt: new Date().toISOString() });
    await writeFile(ENQUIRY_STORE_PATH, JSON.stringify(existing, null, 2), "utf8");
  }

  if (data.company) return { ok: true };

  const result = await notifyOwner(
    {
      subject: "New property enquiry from the website",
      text: [
        `Name: ${data.fullName}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email}`,
        `Interested in: ${data.interest}`,
        `Property type: ${data.propertyType}`,
        `Preferred location: ${data.preferredLocation}`,
        `Budget: ${data.budgetRange}`,
        `Sent from: ${data.sourcePage || "website"}`,
        "",
        data.message || "(no message)",
      ].join("\n"),
      replyTo: data.email,
    },
    { idempotencyKey: `enquiry-${id}` },
  );
  console.log("owner notification", JSON.stringify(result));
  return { ok: true };
}
