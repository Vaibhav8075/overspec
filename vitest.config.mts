import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Starting Postgres in WebAssembly and pricing 2,000 workloads takes far longer on a busy machine.
  test: { testTimeout: 60_000, hookTimeout: 60_000 },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Next.js supplies this module and makes client imports of it fail the build.
      "server-only": fileURLToPath(new URL("./src/test/empty.ts", import.meta.url)),
    },
  },
});
