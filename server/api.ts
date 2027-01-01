import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import { getProtectedContactState, recordPropertyLead } from "../src/lib/contact-leads.server";
import { enquirySchema } from "../src/lib/enquiry";
import { saveEnquiry } from "../src/lib/enquiry.server";
import { homeLoanApplicationSchema } from "../src/lib/home-loan";
import { saveHomeLoanApplication } from "../src/lib/home-loan.server";
import {
  customerLoginSchema,
  customerPhoneLoginSchema,
  customerRegisterSchema,
  landSubmissionSchema,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_LISTING,
  propertyLeadInputSchema,
} from "../src/lib/land-portal";
import {
  buildCustomerCookieHeader,
  getCustomerSession,
  getPublicPropertyBySlug,
  listApprovedProperties,
  listCustomerLands,
  loginCustomer,
  readUploadedImage,
  registerCustomer,
  saveUploadedDocument,
  saveUploadedImages,
  submitCustomerLand,
} from "../src/lib/land-portal.server";
import { loginOrRegisterByPhone } from "../src/lib/phone-auth.server";
import { sellerSchema } from "../src/lib/seller";
import { saveSellerRequest } from "../src/lib/seller.server";

const MAX_UPLOAD_REQUEST_BYTES = MAX_IMAGE_BYTES * MAX_IMAGES_PER_LISTING + 1024 * 1024;
const MAX_JSON_BYTES = 1024 * 1024;

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

async function readRawBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === "string" ? Buffer.from(chunk) : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const text = (await readRawBody(req, MAX_JSON_BYTES)).toString("utf8");
  return text ? JSON.parse(text) : {};
}

export async function handlePublicApiRequest(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", "http://localhost");
  const pathname = url.pathname;
  const method = (req.method ?? "GET").toUpperCase();
  const cookieHeader = req.headers.cookie;

  try {
    if (method === "GET" && pathname.startsWith("/api/uploads/")) {
      const name = pathname.slice("/api/uploads/".length);
      const img = await readUploadedImage(name);
      if (!img) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      res.writeHead(200, {
        "content-type": img.contentType,
        "content-disposition": "inline",
        "cache-control": "public, max-age=31536000, immutable",
      });
      res.end(img.buffer);
      return;
    }

    if (method === "POST" && pathname === "/api/uploads/documents") {
      const contentLength = Number(req.headers["content-length"] ?? "0");
      if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_BYTES + 256 * 1024) {
        sendJson(res, 413, { ok: false, error: "Document too large. Max 5 MB allowed." });
        return;
      }
      const contentType = req.headers["content-type"] ?? "";
      const rawBody = await readRawBody(req, MAX_IMAGE_BYTES + 256 * 1024);
      const formData = await new Response(new Uint8Array(rawBody), {
        headers: contentType ? { "content-type": contentType } : {},
      }).formData();
      const entry = formData.get("file");
      if (!(entry instanceof File)) {
        sendJson(res, 400, { ok: false, error: "Please attach a document file." });
        return;
      }
      const result = await saveUploadedDocument(cookieHeader, entry);
      if (!result.ok) {
        sendJson(res, result.status, { ok: false, error: result.error });
        return;
      }
      sendJson(res, 201, { ok: true, document: result.document });
      return;
    }

    if (method === "POST" && pathname === "/api/uploads") {
      const contentLength = Number(req.headers["content-length"] ?? "0");
      if (Number.isFinite(contentLength) && contentLength > MAX_UPLOAD_REQUEST_BYTES) {
        sendJson(res, 413, {
          error: "Upload too large. Each image must be max 5 MB (up to 8 images).",
        });
        return;
      }
      const contentType = req.headers["content-type"] ?? "";
      const rawBody = await readRawBody(req, MAX_UPLOAD_REQUEST_BYTES);
      const formData = await new Response(new Uint8Array(rawBody), {
        headers: contentType ? { "content-type": contentType } : {},
      }).formData();
      const files: File[] = [];
      for (const entry of formData.getAll("files")) {
        if (entry instanceof File) files.push(entry);
      }
      const result = await saveUploadedImages(cookieHeader, files);
      if (!result.ok) {
        sendJson(res, result.status, { error: result.error });
        return;
      }
      sendJson(res, 201, { urls: result.urls });
      return;
    }

    if (method === "GET" && pathname === "/api/properties") {
      const items = await listApprovedProperties();
      sendJson(res, 200, { items });
      return;
    }

    if (method === "GET" && pathname.startsWith("/api/properties/")) {
      const slug = decodeURIComponent(pathname.slice("/api/properties/".length));
      const property = await getPublicPropertyBySlug(slug);
      if (!property) {
        sendJson(res, 404, { error: "Property not found." });
        return;
      }
      sendJson(res, 200, { property });
      return;
    }

    if (method === "GET" && pathname === "/api/customer/state") {
      const customer = await getCustomerSession(cookieHeader);
      const lands = customer ? await listCustomerLands(cookieHeader) : [];
      sendJson(res, 200, { customer, lands });
      return;
    }

    if (method === "POST" && pathname === "/api/customer/register") {
      const raw = await readJsonBody(req);
      const parsed = customerRegisterSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Please check your registration details.",
        });
        return;
      }
      const result = await registerCustomer(parsed.data);
      if (!result.ok) {
        sendJson(res, 400, result);
        return;
      }
      sendJson(
        res,
        201,
        { ok: true, customer: result.customer },
        { "set-cookie": result.setCookie },
      );
      return;
    }

    if (method === "POST" && pathname === "/api/customer/login") {
      const raw = await readJsonBody(req);
      const parsed = customerLoginSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Please check your email and password.",
        });
        return;
      }
      const result = await loginCustomer(parsed.data);
      if (!result.ok) {
        sendJson(res, 401, result);
        return;
      }
      sendJson(
        res,
        200,
        { ok: true, customer: result.customer },
        { "set-cookie": result.setCookie },
      );
      return;
    }

    if (method === "POST" && pathname === "/api/customer/phone-login") {
      const raw = await readJsonBody(req);
      const parsed = customerPhoneLoginSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Please enter a valid mobile number.",
        });
        return;
      }
      const result = await loginOrRegisterByPhone(parsed.data);
      if (!result.ok) {
        sendJson(res, 400, result);
        return;
      }
      sendJson(
        res,
        200,
        { ok: true, customer: result.customer },
        { "set-cookie": result.setCookie },
      );
      return;
    }

    if (method === "POST" && pathname === "/api/customer/logout") {
      sendJson(res, 200, { ok: true }, { "set-cookie": buildCustomerCookieHeader("", 0) });
      return;
    }

    if (method === "POST" && pathname === "/api/customer/lands") {
      const raw = await readJsonBody(req);
      const parsed = landSubmissionSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Please check the entered land details.",
        });
        return;
      }
      const result = await submitCustomerLand(cookieHeader, parsed.data);
      sendJson(res, result.ok ? 201 : 400, result);
      return;
    }

    if (method === "POST" && pathname === "/api/contact/state") {
      const raw = await readJsonBody(req);
      const parsed = z.object({ accessToken: z.string().optional() }).optional().safeParse(raw);
      const state = await getProtectedContactState(
        cookieHeader,
        parsed.success ? parsed.data?.accessToken : undefined,
      );
      sendJson(res, 200, state);
      return;
    }

    if (method === "POST" && pathname === "/api/contact/lead") {
      const raw = await readJsonBody(req);
      const parsed = propertyLeadInputSchema
        .extend({ accessToken: z.string().optional() })
        .safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, { ok: false, error: "Invalid property lead request." });
        return;
      }
      const { accessToken, ...leadInput } = parsed.data;
      const result = await recordPropertyLead(cookieHeader, leadInput, accessToken);
      sendJson(res, result.ok ? 200 : 401, result);
      return;
    }

    if (method === "POST" && pathname === "/api/enquiries") {
      const raw = await readJsonBody(req);
      const parsed = enquirySchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, { ok: false, error: "Please check your enquiry details." });
        return;
      }
      const result = await saveEnquiry(parsed.data);
      sendJson(res, result.ok ? 201 : 500, result);
      return;
    }

    if (method === "POST" && pathname === "/api/seller") {
      const raw = await readJsonBody(req);
      const parsed = sellerSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, { ok: false, error: "Please check your property details." });
        return;
      }
      const result = await saveSellerRequest(parsed.data);
      sendJson(res, result.ok ? 201 : 500, result);
      return;
    }

    if (method === "POST" && pathname === "/api/home-loan") {
      const raw = await readJsonBody(req);
      const parsed = homeLoanApplicationSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Please check home loan details.",
        });
        return;
      }
      const result = await saveHomeLoanApplication(parsed.data);
      sendJson(res, result.ok ? 201 : 500, result);
      return;
    }

    sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    if (err instanceof Error && err.message === "PAYLOAD_TOO_LARGE") {
      sendJson(res, 413, {
        ok: false,
        error: "Upload too large. Each image must be max 5 MB (up to 8 images).",
      });
      return;
    }
    console.error("Public API error:", err);
    sendJson(res, 500, { ok: false, error: "Internal server error." });
  }
}
