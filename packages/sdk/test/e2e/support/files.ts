import type { PlayerClient } from "../../../src/index";
import { getValue } from "./results";

export interface TestFile {
  contentType: string;
  content: string;
}

export const photoFile: TestFile = { contentType: "image/jpeg", content: "the whole team, smiling" };
export const videoFile: TestFile = { contentType: "video/mp4", content: "the whole team, upside down" };

export async function uploadFile(player: PlayerClient, mediaId: string, file: TestFile): Promise<number> {
  const { url } = getValue(await player.startUpload({ mediaId, contentType: file.contentType }));
  return sendFile(url, file);
}

export async function sendFile(url: string, file: TestFile): Promise<number> {
  const { contentType, content } = file;
  const { status } = await fetch(url, { method: "PUT", headers: { "Content-Type": contentType }, body: content });
  return status;
}

export async function openFile(url: string): Promise<TestFile> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`The file did not open: ${response.status}`);
  return { contentType: response.headers.get("Content-Type") ?? "", content: await response.text() };
}
