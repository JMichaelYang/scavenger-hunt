import { afterAll, beforeAll, beforeEach, inject } from "vitest";
import { createSdk } from "../../../src/index";
import type { Sdk } from "../../../src/index";
import type { LocalDatabase } from "./local-database";
import { openLocalFileStorage } from "./local-file-storage";
import type { LocalFileStorage } from "./local-file-storage";

declare module "vitest" {
  export interface ProvidedContext {
    storage: "memory" | "d1";
  }
}

type SdkOptions = Parameters<typeof createSdk>[0];

let storage: Pick<SdkOptions, "database" | "fileStorage"> = {};
let localFiles: LocalFileStorage | undefined;

beforeAll(async () => {
  localFiles = await openLocalFileStorage();
  storage = { ...storage, fileStorage: localFiles.fileStorage };
});
beforeEach(() => localFiles?.reset());
afterAll(() => localFiles?.dispose());

if (inject("storage") === "d1") {
  let local: LocalDatabase | undefined;

  beforeAll(async () => {
    const { openLocalDatabase } = await import("./local-database");
    local = await openLocalDatabase();
    storage = { ...storage, database: local.database };
  });
  beforeEach(() => local?.reset());
  afterAll(() => local?.dispose());
}

export function createTestSdk(options: Omit<SdkOptions, "database">): Sdk {
  return createSdk({ ...storage, ...options });
}

export function failNextFileDeletion(): void {
  localFiles?.failNextDelete();
}
