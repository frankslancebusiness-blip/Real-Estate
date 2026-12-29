import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { handleAdminRequest } from "./server/api";

function adminApiPlugin(): Plugin {
  return {
    name: "aurelle-admin-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith("/api/")) {
          next();
          return;
        }
        handleAdminRequest(req, res).catch((err) => {
          console.error(err);
          if (!res.headersSent) {
            res.writeHead(500);
            res.end("Internal server error");
          }
        });
      });
    },
  };
}

export default defineConfig({
  server: {
    port: 8081,
  },
  preview: {
    port: 8081,
  },
  plugins: [tailwindcss(), viteReact(), adminApiPlugin()],
});
