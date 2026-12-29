import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { handleAdminRequest } from "./api";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const PORT = Number(process.env["PORT"] ?? 8081);

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".json": "application/json",
};

async function handleRequest(req: Parameters<typeof handleAdminRequest>[0], res: Parameters<typeof handleAdminRequest>[1]) {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname.startsWith("/api/")) {
    await handleAdminRequest(req, res);
    return;
  }

  const safePath = url.pathname === "/" ? "/index.html" : url.pathname;
  const target = path.resolve(DIST_DIR, `.${safePath}`);
  if (!target.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const content = await readFile(target);
    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, { "content-type": mimeTypes[ext] ?? "application/octet-stream" });
    res.end(content);
  } catch {
    const indexHtml = await readFile(path.join(DIST_DIR, "index.html"));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(indexHtml);
  }
}

const server = createServer((req, res) => {
  void handleRequest(req, res).catch((err) => {
    console.error("Server error:", err);
    if (!res.headersSent) {
      res.writeHead(500);
      res.end("Internal server error");
    }
  });
});

server.listen(PORT, () => {
  console.log(`Aurelle Admin Website running at http://localhost:${PORT}/`);
});
