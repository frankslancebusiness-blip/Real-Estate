import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";
import { handlePublicApiRequest } from "./api";

const distDir = path.resolve(process.cwd(), "dist");
const port = Number(process.env["PORT"] ?? "8080");

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".json": "application/json; charset=utf-8",
};

async function handleRequest(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  if (url.pathname.startsWith("/api/")) {
    await handlePublicApiRequest(req, res);
    return;
  }

  const requested = url.pathname === "/" ? "/index.html" : url.pathname;
  const candidate = path.resolve(distDir, `.${requested}`);
  const safePath = candidate.startsWith(distDir) ? candidate : path.join(distDir, "index.html");

  let targetFile = path.join(distDir, "index.html");
  try {
    const info = await stat(safePath);
    if (info.isFile()) targetFile = safePath;
  } catch {
    targetFile = path.join(distDir, "index.html");
  }

  const ext = path.extname(targetFile).toLowerCase();
  res.writeHead(200, { "content-type": mimeTypes[ext] ?? "application/octet-stream" });
  createReadStream(targetFile).pipe(res);
}

const server = createServer((req, res) => {
  void handleRequest(req, res);
});

server.listen(port, () => {
  console.log(`Aurelle Estates React + TypeScript server listening on http://localhost:${port}`);
});
