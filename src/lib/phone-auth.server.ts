import { randomUUID } from "node:crypto";
import {
  normalizePhoneDigits,
  type CustomerAccount,
  type CustomerPhoneLoginInput,
} from "./land-portal";
import { buildCustomerCookieHeader } from "./land-portal.server";
import {
  getSupabaseServerClient,
  hashPassword,
  readStore,
  SESSION_MAX_AGE_SECONDS,
  signToken,
  withStoreLock,
  writeStore,
  type StoredCustomer,
  type SupabaseCustomerRow,
} from "./portal-storage.server";

/** Signs in an existing customer by phone number or creates a visitor account. */
export async function loginOrRegisterByPhone(
  input: CustomerPhoneLoginInput,
): Promise<
  | { ok: true; customer: CustomerAccount; setCookie: string }
  | { ok: false; error: string }
> {
  const normalized = normalizePhoneDigits(input.phone);
  const trimmedPhone = input.phone.trim();
  const providedName = input.fullName?.trim();

  const sb = getSupabaseServerClient();
  if (sb) {
    const { data: candidates } = await sb
      .from("customers")
      .select("id, full_name, email, phone, password_hash, created_at")
      .ilike("phone", `%${normalized.slice(-4)}%`)
      .returns<SupabaseCustomerRow[]>();
    const existing = candidates?.find((row) => normalizePhoneDigits(row.phone) === normalized);
    if (existing) {
      const token = await signToken({
        role: "customer",
        sub: existing.id,
        email: existing.email,
        exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
      });
      return {
        ok: true,
        customer: {
          id: existing.id,
          fullName: existing.full_name,
          email: existing.email,
          phone: existing.phone,
          createdAt: existing.created_at,
        },
        setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
      };
    }

    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const email = `visitor.${normalized}.${id.slice(0, 6)}@phone.aurelleestates.com`;
    const fullName = providedName || `Visitor (${trimmedPhone})`;
    const { error } = await sb.from("customers").insert({
      id,
      full_name: fullName,
      email,
      phone: trimmedPhone,
      password_hash: hashPassword(randomUUID()),
      created_at: createdAt,
    });
    if (error) {
      return { ok: false, error: "Could not verify your mobile number. Please try again." };
    }
    const token = await signToken({
      role: "customer",
      sub: id,
      email,
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    return {
      ok: true,
      customer: { id, fullName, email, phone: trimmedPhone, createdAt },
      setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
    };
  }

  return withStoreLock(async () => {
    const store = await readStore();
    const existing = store.customers.find((c) => normalizePhoneDigits(c.phone) === normalized);
    if (existing) {
      const token = await signToken({
        role: "customer",
        sub: existing.id,
        email: existing.email,
        exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
      });
      return {
        ok: true,
        customer: {
          id: existing.id,
          fullName: existing.fullName,
          email: existing.email,
          phone: existing.phone,
          createdAt: existing.createdAt,
        },
        setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
      };
    }

    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const customer: StoredCustomer = {
      id,
      fullName: providedName || `Visitor (${trimmedPhone})`,
      email: `visitor.${normalized}@phone.aurelleestates.com`,
      phone: trimmedPhone,
      passwordHash: hashPassword(randomUUID()),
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
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.createdAt,
      },
      setCookie: buildCustomerCookieHeader(token, SESSION_MAX_AGE_SECONDS),
    };
  });
}
