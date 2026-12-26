import type { MediaRepo } from "../../application/repo/media-repo";

export class UnconfiguredMediaRepo implements MediaRepo {
  async createUploadUrl(): Promise<string> {
    throw createSetupError();
  }

  async createViewUrl(): Promise<string> {
    throw createSetupError();
  }

  async deleteAll(): Promise<void> {}
}

function createSetupError(): Error {
  return new Error("Photos and videos need the `fileStorage` option of createSdk, which is missing.");
}
