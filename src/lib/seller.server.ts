import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { notifyOwner } from "./notify.server";
import { DATA_DIR, ensureDirs, getSupabaseServerClient } from "./portal-storage.server";
import type { SellerInput } from "./seller";

const SELLER_STORE_PATH = path.join(DATA_DIR, "seller-requests.json");

export async function saveSellerRequest(data: SellerInput): Promise<{ ok: boolean }> {
  const id = randomUUID();
  const sb = getSupabaseServerClient();

  if (sb) {
    const { error } = await sb.from("seller_requests").insert({
      id,
      full_name: data.fullName,
      phone: data.phone,
      email: data.email,
      property_type: data.propertyType,
      location: data.location,
      area: data.area,
      expected_price: data.expectedPrice,
      message: data.message,
      source_page: data.sourcePage,
    });
    if (error) {
      console.error("seller request insert failed", error.message);
      return { ok: false };
    }
  } else {
    await ensureDirs();
    let existing: Array<SellerInput & { id: string; createdAt: string }> = [];
    try {
      const raw = await readFile(SELLER_STORE_PATH, "utf8");
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
    existing.unshift({ ...data, id, createdAt: new Date().toISOString() });
    await writeFile(SELLER_STORE_PATH, JSON.stringify(existing, null, 2), "utf8");
  }

  if (data.company) return { ok: true };

  const result = await notifyOwner(
    {
      subject: "New property to sell, sent from the website",
      text: [
        `Owner: ${data.fullName}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email || "(not given)"}`,
        `Property type: ${data.propertyType}`,
        `Location: ${data.location}`,
        `Size: ${data.area}`,
        `Expected price: ${data.expectedPrice}`,
        `Sent from: ${data.sourcePage || "website"}`,
        "",
        data.message || "(no further details)",
      ].join("\n"),
      ...(data.email ? { replyTo: data.email } : {}),
    },
    { idempotencyKey: `seller-${id}` },
  );
  console.log("owner notification", JSON.stringify(result));
  return { ok: true };
}
