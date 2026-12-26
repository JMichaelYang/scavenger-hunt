import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "scavenger-hunt",
    compatibilityDate: "2026-12-17",
    entrypoint: "src/index.ts",
    domains: ["lostincancun.org"],
    workersDev: false,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      HOST_KEY: bindings.secret(),
      R2_BUCKET_URL: bindings.secret(),
      R2_ACCESS_KEY_ID: bindings.secret(),
      R2_SECRET_ACCESS_KEY: bindings.secret(),
      DATABASE: bindings.d1({
        name: "scavenger-hunt",
        id: "4dc82fa7-7689-45a8-a609-fe051c2a7eee",
      }),
      FILES: bindings.r2({
        name: "scavenger-hunt",
        dev: {
          experimentalS3Credentials: {
            accessKeyId: "local-key",
            secretAccessKey: "local-secret",
          },
        },
      }),
    },
  },
});
