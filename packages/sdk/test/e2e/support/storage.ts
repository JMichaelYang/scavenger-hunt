import { afterAll, beforeAll, beforeEach, inject } from "vitest";
import { createSdk } from "../../../src/index";
import type { Sdk } from "../../../src/index";
import type { LocalDatabase } from "./local-database";

declare module "vitest" {
  export interface ProvidedContext {
    storage: "memory" | "d1";
  }
}

type SdkOptions = Parameters<typeof createSdk>[0];

let storage: Pick<SdkOptions, "database"> = {};

if (inject("storage") === "d1") {
  let local: LocalDatabase | undefined;

  beforeAll(async () => {
    const { openLocalDatabase } = await import("./local-database");
    local = await openLocalDatabase();
    storage = { database: local.database };
  });
  beforeEach(() => local?.reset());
  afterAll(() => local?.dispose());
}

export function createTestSdk(options: Omit<SdkOptions, "database">): Sdk {
  return createSdk({ ...options, ...storage });
}
