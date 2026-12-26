import type { MediaRepo } from "../../application/repo/media-repo";
import type { R2Source } from "../source/r2-source";

export class R2MediaRepo implements MediaRepo {
  private readonly source: R2Source;

  constructor(source: R2Source) {
    this.source = source;
  }

  async createUploadUrl(gameId: string, teamId: string, mediaId: string, contentType: string): Promise<string> {
    return this.source.signPut(toObjectKey(gameId, teamId, mediaId), contentType);
  }

  async createViewUrl(gameId: string, teamId: string, mediaId: string): Promise<string> {
    return this.source.signGet(toObjectKey(gameId, teamId, mediaId));
  }

  async deleteAll(gameId: string): Promise<void> {
    await this.source.delete(await this.source.list(`${toObjectKey(gameId)}/`));
  }
}

function toObjectKey(...ids: string[]): string {
  return ids.map((id) => encodeURIComponent(id).replaceAll(".", "%2E")).join("/");
}
