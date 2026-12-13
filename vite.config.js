import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  build: { rollupOptions: { input: ["index.html", "prueba/index.html"] } },
  test: {
    environment: "jsdom",
    coverage: {
      provider: "v8",
      include: ["src/**/*.{js,jsx}"],
      reporter: ["text", "html", "json-summary"],
      thresholds: { lines: 85, statements: 85, functions: 85, branches: 85 },
    },
  },
});
