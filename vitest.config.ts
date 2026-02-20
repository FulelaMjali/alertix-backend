import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    // Run tests in Node (not browser)
    environment: "node",
    // Global setup run once before all test files
    globalSetup: "./tests/globalSetup.ts",
    // Setup run before each test file
    setupFiles: ["./tests/setup.ts"],
    // Show detailed output per test
    reporter: "verbose",
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      // Only measure coverage for src files — not tests themselves
      include: ["src/**/*.ts"],
      exclude: ["src/server.ts", "src/config/**"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
