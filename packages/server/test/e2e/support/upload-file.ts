import type { LocalServer } from "./local-server";

export async function uploadFile(
  server: LocalServer,
  param: { gameId: string; teamId: string; playerId: string },
  file: { mediaId: string; contentType: string; bytes: Uint8Array<ArrayBuffer> },
): Promise<void> {
  const { mediaId, contentType, bytes } = file;
  const player = server.client.api.games[":gameId"].teams[":teamId"].players[":playerId"];
  const upload = await (await player.uploads.$post({ param, json: { mediaId, contentType } })).json();
  if (!upload.ok) throw new Error(upload.reason);

  const stored = await fetch(upload.value.url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: bytes,
  });
  if (!stored.ok) throw new Error(`Upload failed with status ${stored.status}`);
}
