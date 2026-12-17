import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import type { IncomingMessage, ServerResponse } from "node:http";

const MAX_ERROR_BODY_BYTES = 32 * 1024;

function createClientErrorMiddleware() {
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url !== "/__client-error" || req.method !== "POST") {
      next();
      return;
    }

    let body = "";
    let size = 0;

    req.on("data", (chunk: Buffer | string) => {
      const text = typeof chunk === "string" ? chunk : chunk.toString("utf8");
      size += Buffer.byteLength(text, "utf8");
      if (size <= MAX_ERROR_BODY_BYTES) {
        body += text;
      }
    });

    req.on("end", () => {
      try {
        const payload = JSON.parse(body || "{}") as Record<string, unknown>;
        const status = payload.status ?? 500;
        const context = payload.context ?? "Unknown";
        const timestamp = payload.timestamp ?? new Date().toISOString();

        console.error(
          "\n============================================================",
        );
        console.error(`[CLIENT ERROR -> SERVER] HTTP ${status} | ${context}`);
        console.error(`Time    : ${timestamp}`);
        if (payload.url) console.error(`URL     : ${payload.url}`);
        if (payload.name) console.error(`Name    : ${payload.name}`);
        if (payload.code) console.error(`Code    : ${payload.code}`);
        if (payload.message) console.error(`Message : ${payload.message}`);
        if (payload.details) console.error(`Details : ${payload.details}`);
        if (payload.stack) console.error(`Stack   :\n${payload.stack}`);
        console.error(
          "============================================================\n",
        );
      } catch (parseErr) {
        console.error("[CLIENT ERROR -> SERVER] Payload tidak valid:", parseErr);
      }

      res.statusCode = 204;
      res.end();
    });
  };
}

function clientErrorLoggerPlugin(): Plugin {
  const middleware = createClientErrorMiddleware();
  return {
    name: "client-error-logger",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), clientErrorLoggerPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@tests": path.resolve(__dirname, "./tests"),
    },
  },
});
