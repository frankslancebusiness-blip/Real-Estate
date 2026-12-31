import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { HomeLoanApplicationInput } from "./home-loan";
import { notifyOwner } from "./notify.server";
import { DATA_DIR, ensureDirs, getSupabaseServerClient } from "./portal-storage.server";

const HOME_LOAN_STORE_PATH = path.join(DATA_DIR, "home-loan-enquiries.json");

type StoredHomeLoanApplication = HomeLoanApplicationInput & {
  id: string;
  createdAt: string;
};

export async function saveHomeLoanApplication(
  data: HomeLoanApplicationInput,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const id = randomUUID();
  const createdAt = new Date().toISOString();

  const sb = getSupabaseServerClient();
  if (sb) {
    const { error } = await sb.from("enquiries").insert({
      id,
      full_name: data.fullName,
      phone: data.phone,
      email: data.email,
      interest: `Home Loan (${data.loanType})`,
      property_type: data.employmentType,
      preferred_location: data.propertyReference,
      budget_range: `₹${data.loanAmountCr} Cr · ${data.tenureYears} yrs`,
      message: data.message,
      source_page: "/home-loan",
    });
    if (error) {
      return { ok: false, error: "Could not submit your home loan enquiry. Please try again." };
    }
  } else {
    await ensureDirs();
    let existing: StoredHomeLoanApplication[] = [];
    try {
      const raw = await readFile(HOME_LOAN_STORE_PATH, "utf8");
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    } catch {
      existing = [];
    }
    existing.unshift({ ...data, id, createdAt });
    await writeFile(HOME_LOAN_STORE_PATH, JSON.stringify(existing, null, 2), "utf8");
  }

  await notifyOwner(
    {
      subject: "New Home Loan Application Enquiry",
      text: [
        `Applicant: ${data.fullName}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email}`,
        `Employment: ${data.employmentType}`,
        `Loan Type: ${data.loanType}`,
        `Property / Budget: ${data.propertyReference}`,
        `Required Loan: ₹${data.loanAmountCr} Cr over ${data.tenureYears} years`,
        "",
        data.message || "(no notes)",
      ].join("\n"),
      replyTo: data.email,
    },
    { idempotencyKey: `home-loan-${id}` },
  );

  return { ok: true, id };
}
