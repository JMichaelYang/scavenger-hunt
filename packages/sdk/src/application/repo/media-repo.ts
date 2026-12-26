export interface MediaRepo {
  createUploadUrl(gameId: string, teamId: string, mediaId: string, contentType: string): Promise<string>;
  createViewUrl(gameId: string, teamId: string, mediaId: string): Promise<string>;
  deleteAll(gameId: string): Promise<void>;
}
