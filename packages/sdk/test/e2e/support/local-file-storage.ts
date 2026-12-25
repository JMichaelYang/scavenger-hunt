import { once } from "node:events";
import { createServer } from "node:http";
import type { IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { buffer } from "node:stream/consumers";
import { AwsClient } from "aws4fetch";

export interface LocalFileStorage {
  fileStorage: { bucketUrl: string; accessKeyId: string; secretAccessKey: string };
  reset: () => void;
  dispose: () => Promise<void>;
}

interface StoredFile {
  contentType: string;
  bytes: Buffer;
}

const credentials = { accessKeyId: "local-key", secretAccessKey: "local-secret" };
const client = new AwsClient({ ...credentials, service: "s3", region: "auto" });

export async function openLocalFileStorage(): Promise<LocalFileStorage> {
  const files = new Map<string, StoredFile>();

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "", `http://${request.headers.host}`);
    const contentType = request.headers["content-type"];
    const name = decodeURIComponent(url.pathname);
    const bytes = await buffer(request);

    if (!(await isSignatureValid(request, url))) {
      response.writeHead(403).end();
    } else if (request.method === "PUT") {
      files.set(name, { contentType: contentType ?? "application/octet-stream", bytes });
      response.writeHead(200).end();
    } else {
      const file = files.get(name);
      if (file) response.writeHead(200, { "Content-Type": file.contentType }).end(file.bytes);
      else response.writeHead(404).end();
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;

  return {
    fileStorage: { bucketUrl: `http://127.0.0.1:${port}/media`, ...credentials },
    reset: () => files.clear(),
    dispose: async () => {
      server.close();
      server.closeAllConnections();
      await once(server, "close");
    },
  };
}

async function isSignatureValid(request: IncomingMessage, url: URL): Promise<boolean> {
  const { method = "GET", headers } = request;
  const signature = url.searchParams.get("X-Amz-Signature");
  const datetime = url.searchParams.get("X-Amz-Date");
  if (!signature || !datetime) return false;

  const unsigned = new URL(url);
  unsigned.searchParams.delete("X-Amz-Signature");
  const contentType = headers["content-type"];
  const expected = await client.sign(unsigned.href, {
    method,
    headers: contentType ? { "Content-Type": contentType } : {},
    aws: { signQuery: true, allHeaders: true, datetime },
  });
  return new URL(expected.url).searchParams.get("X-Amz-Signature") === signature;
}
