import type { IncomingMessage, ServerResponse } from "node:http";
import {
  adminLandSchema,
  adminLeadUpdateSchema,
  adminLoginSchema,
  adminReviewSchema,
  adminSettingsSchema,
  adminUpdateLandSchema,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_LISTING,
} from "../src/types";

const MAX_UPLOAD_REQUEST_BYTES = MAX_IMAGE_BYTES * MAX_IMAGES_PER_LISTING + 1024 * 1024;
const MAX_JSON_BYTES = 1024 * 1024;
import {
  ADMIN_COOKIE,
  createAdminLand,
  deleteLand,
  listDashboard,
  resolveAdminCredentials,
  reviewLand,
  SESSION_MAX_AGE_SECONDS,
  signAdminToken,
  updateLand,
  verifyAdminCredentials,
  verifyAdminToken,
} from "./portal-store";
import {
  readAdminUploadedImage,
  saveAdminDocument,
  saveAdminImages,
  updateBusinessSettings,
  updatePropertyLead,
} from "./store-helpers";

function parseCookies(header: string | undefined): Record<string, string> {
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

function sendJson(res: ServerResponse, status: number, body: unknown, extraHeaders?: Record<string, string>) {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  res.end(json);
}

async function readRawBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === "string" ? Buffer.from(chunk) : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error("PAYLOAD_TOO_LARGE");
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const text = (await readRawBody(req, MAX_JSON_BYTES)).toString("utf8");
  return text ? JSON.parse(text) : {};
}

function buildCookieHeader(value: string, maxAge: number): string {
  const secure = process.env["NODE_ENV"] === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export async function handleAdminRequest(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", "http://localhost");
  const pathname = url.pathname;
  const method = (req.method ?? "GET").toUpperCase();

  try {
    if (method === "GET" && pathname.startsWith("/api/uploads/")) {
      const name = pathname.slice("/api/uploads/".length);
      const img = await readAdminUploadedImage(name);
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

    const cookies = parseCookies(req.headers.cookie);
    const adminSession = await verifyAdminToken(cookies[ADMIN_COOKIE]);
    const { usingDefaultCredentials } = resolveAdminCredentials();

    if (method === "GET" && pathname === "/api/admin/state") {
      if (!adminSession) {
        sendJson(res, 200, {
          admin: null,
          usingDefaultCredentials,
          lands: [],
          customers: [],
          customerCount: 0,
          leads: [],
          settings: null,
        });
        return;
      }
      const dash = await listDashboard();
      sendJson(res, 200, {
        admin: adminSession,
        usingDefaultCredentials,
        lands: dash.lands,
        customers: dash.customers,
        customerCount: dash.customerCount,
        leads: dash.leads,
        settings: dash.settings,
      });
      return;
    }

    if (method === "POST" && pathname === "/api/admin/login") {
      const raw = await readJsonBody(req);
      const parsed = adminLoginSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." });
        return;
      }
      const validEmail = verifyAdminCredentials(parsed.data.email, parsed.data.password);
      if (!validEmail) {
        sendJson(res, 401, { ok: false, error: "Invalid admin email or password." });
        return;
      }
      const token = await signAdminToken(validEmail);
      sendJson(
        res,
        200,
        { ok: true, email: validEmail },
        { "set-cookie": buildCookieHeader(token, SESSION_MAX_AGE_SECONDS) },
      );
      return;
    }

    if (method === "POST" && pathname === "/api/admin/logout") {
      sendJson(res, 200, { ok: true }, { "set-cookie": buildCookieHeader("", 0) });
      return;
    }

    if (!adminSession) {
      sendJson(res, 401, { ok: false, error: "Admin sign-in is required." });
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
      const result = await saveAdminImages(files);
      if (!result.ok) {
        sendJson(res, result.status, { error: result.error });
        return;
      }
      sendJson(res, 201, { urls: result.urls });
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
      const result = await saveAdminDocument(entry);
      if (!result.ok) {
        sendJson(res, result.status, { ok: false, error: result.error });
        return;
      }
      sendJson(res, 201, { ok: true, document: result.document });
      return;
    }

    if (method === "POST" && pathname === "/api/admin/lands") {
      const raw = await readJsonBody(req);
      const parsed = adminLandSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid land data." });
        return;
      }
      const land = await createAdminLand(parsed.data);
      sendJson(res, 201, { ok: true, land });
      return;
    }

    if (method === "POST" && pathname === "/api/admin/review") {
      const raw = await readJsonBody(req);
      const parsed = adminReviewSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, { ok: false, error: "Invalid review request." });
        return;
      }
      const land = await reviewLand(parsed.data);
      if (!land) {
        sendJson(res, 404, { ok: false, error: "Submission not found." });
        return;
      }
      sendJson(res, 200, { ok: true, land });
      return;
    }

    if ((method === "PATCH" || method === "PUT") && pathname.startsWith("/api/admin/lands/")) {
      const id = pathname.slice("/api/admin/lands/".length);
      if (!id) {
        sendJson(res, 400, { ok: false, error: "Missing listing id." });
        return;
      }
      const raw = await readJsonBody(req);
      const bodyObj = raw && typeof raw === "object" ? raw : {};
      const parsed = adminUpdateLandSchema.safeParse({ ...bodyObj, id });
      if (!parsed.success) {
        sendJson(res, 400, {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid land update data.",
        });
        return;
      }
      const land = await updateLand(parsed.data);
      if (!land) {
        sendJson(res, 404, { ok: false, error: "Listing not found." });
        return;
      }
      sendJson(res, 200, { ok: true, land });
      return;
    }

    if (method === "DELETE" && pathname.startsWith("/api/admin/lands/")) {
      const id = pathname.slice("/api/admin/lands/".length);
      if (!id) {
        sendJson(res, 400, { ok: false, error: "Missing listing id." });
        return;
      }
      const deleted = await deleteLand(id);
      if (!deleted) {
        sendJson(res, 404, { ok: false, error: "Listing not found." });
        return;
      }
      sendJson(res, 200, { ok: true });
      return;
    }

    if (method === "PUT" && pathname === "/api/admin/settings") {
      const raw = await readJsonBody(req);
      const parsed = adminSettingsSchema.safeParse(raw);
      if (!parsed.success) {
        sendJson(res, 400, {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid business settings.",
        });
        return;
      }
      const settings = await updateBusinessSettings(parsed.data);
      sendJson(res, 200, { ok: true, settings });
      return;
    }

    if (method === "PATCH" && pathname.startsWith("/api/admin/leads/")) {
      const id = pathname.slice("/api/admin/leads/".length);
      if (!id) {
        sendJson(res, 400, { ok: false, error: "Missing lead id." });
        return;
      }
      const raw = await readJsonBody(req);
      const bodyObj = raw && typeof raw === "object" ? raw : {};
      const parsed = adminLeadUpdateSchema.safeParse({ ...bodyObj, id });
      if (!parsed.success) {
        sendJson(res, 400, { ok: false, error: "Invalid lead update request." });
        return;
      }
      const lead = await updatePropertyLead(parsed.data);
      if (!lead) {
        sendJson(res, 404, { ok: false, error: "Lead not found." });
        return;
      }
      sendJson(res, 200, { ok: true, lead });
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
    console.error("Admin API error:", err);
    sendJson(res, 500, { ok: false, error: "Internal server error." });
  }
}
