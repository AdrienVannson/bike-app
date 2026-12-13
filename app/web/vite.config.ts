import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET } = loadEnv(mode, process.cwd(), "API_");

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      // Serve the api under /api
      // TODO: without API_PROXY_TARGET, /api/* gets index.html back (SPA
      // fallback) and the app fails with a JSON parse error: warn or fail when
      // it is missing. Also, nothing serves /api in deployed builds yet.
      proxy: API_PROXY_TARGET
        ? {
            "/api": {
              target: API_PROXY_TARGET,
              changeOrigin: true,
              rewrite: (path) => path.replace(/^\/api/, ""),
            },
          }
        : undefined,
    },
  };
});
