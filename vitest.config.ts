import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["{src,worker,werkzeuge/matbot}/**/*.test.ts"],
  },
});
