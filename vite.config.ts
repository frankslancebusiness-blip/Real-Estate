import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { handlePublicApiRequest } from "./server/api";

function publicApiPlugin(): Plugin {
  return {
    name: "aurelle-public-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith("/api/")) {
          next();
          return;
        }
        handlePublicApiRequest(req, res).catch((err) => {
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
    port: 8080,
  },
  preview: {
    port: 8080,
  },
  plugins: [tailwindcss(), tsconfigPaths(), viteReact(), publicApiPlugin()],
});
