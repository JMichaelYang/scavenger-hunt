import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      { extends: true, test: { name: "memory", provide: { storage: "memory" } } },
      { extends: true, test: { name: "d1", provide: { storage: "d1" } } },
    ],
  },
});
