import { defineConfig } from "vitest/config";
export default defineConfig({
  oxc: { jsx: { runtime: "classic", pragma: "React.createElement", pragmaFrag: "React.Fragment" } },
  test: { environment: "jsdom", setupFiles: ["tests/setup.js"], include: ["tests/**/*.test.{js,jsx}"] },
});
