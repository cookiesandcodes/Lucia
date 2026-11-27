import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, loadConfigFromFile } from "vite";
import { createPreviewApi } from "./ui-preview-api.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const loaded = await loadConfigFromFile(
  { command: "serve", mode: "development" },
  path.join(root, "vite.config.ts"),
);
const respond = createPreviewApi();
const preview = {
  name: "animama-ui-preview",
  /** Standalone launcher only: this middleware is never part of app builds. */
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const url = new URL(request.url, "http://localhost");
      if (!/^\/(?:v1(?:\/|$)|health$|api\/telemetry\/)/.test(url.pathname))
        return next();
      if (url.pathname.startsWith("/api/telemetry/")) {
        response.writeHead(204);
        response.end();
        return;
      }
      try {
        const chunks = [];
        for await (const chunk of request) {
          chunks.push(chunk);
          if (chunks.reduce((size, value) => size + value.length, 0) > 65536) {
            response.writeHead(413);
            response.end();
            return;
          }
        }
        const text = Buffer.concat(chunks).toString();
        const result = respond(
          request.method,
          url,
          text ? JSON.parse(text) : {},
        );
        response.writeHead(result.status, {
          "content-type": "application/json",
          "cache-control": "no-store",
        });
        response.end(JSON.stringify(result.data));
      } catch {
        response.writeHead(400, { "content-type": "application/json" });
        response.end(
          JSON.stringify({ detail: { code: "invalid_preview_request" } }),
        );
      }
    });
  },
  transformIndexHtml(html) {
    return html.replace(
      "</body>",
      `<aside style="position:fixed;right:12px;bottom:12px;z-index:2147483647;padding:7px 12px;border:1px solid #555;border-radius:8px;background:#202126;color:#eee;font:12px system-ui;pointer-events:none">UI preview · sample data · no runtime</aside></body>`,
    );
  },
};
const server = await createServer({
  ...loaded.config,
  configFile: false,
  root,
  plugins: [preview, ...(loaded.config.plugins ?? [])],
  // No connection to a runtime, even when proxy environment variables are set.
  server: {
    ...loaded.config.server,
    host: "127.0.0.1",
    port: 8000,
    strictPort: true,
    proxy: {},
  },
});
await server.listen();
server.printUrls();
console.log("UI preview uses in-memory sample data. Restart to reset it.");
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, async () => {
    await server.close();
    process.exit(0);
  });
