import { createHash } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import type { IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { buffer } from "node:stream/consumers";
import { AwsClient } from "aws4fetch";

export interface LocalFileStorage {
  fileStorage: { bucketUrl: string; accessKeyId: string; secretAccessKey: string };
  failNextDelete: () => void;
  reset: () => void;
  dispose: () => Promise<void>;
}

interface StoredFile {
  contentType: string;
  bytes: Buffer;
}

const PAGE_SIZE = 2;
const BUCKET_PATH = "/media";

const credentials = { accessKeyId: "local-key", secretAccessKey: "local-secret" };
const client = new AwsClient({ ...credentials, service: "s3", region: "auto" });

export async function openLocalFileStorage(): Promise<LocalFileStorage> {
  const files = new Map<string, StoredFile>();
  let shouldFailNextDelete = false;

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
    } else if (url.pathname === BUCKET_PATH && request.method === "GET") {
      response.writeHead(200, { "Content-Type": "application/xml" }).end(listFiles(files, url.searchParams));
    } else if (url.pathname === BUCKET_PATH && request.method === "POST" && url.searchParams.has("delete")) {
      if (request.headers["x-amz-checksum-sha256"] !== createHash("sha256").update(bytes).digest("base64")) {
        response.writeHead(400).end();
        return;
      }
      const limit = shouldFailNextDelete ? 1 : Infinity;
      shouldFailNextDelete = false;
      response
        .writeHead(200, { "Content-Type": "application/xml" })
        .end(deleteFiles(files, bytes.toString(), limit));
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
    fileStorage: { bucketUrl: `http://127.0.0.1:${port}${BUCKET_PATH}`, ...credentials },
    failNextDelete: () => {
      shouldFailNextDelete = true;
    },
    reset: () => {
      files.clear();
      shouldFailNextDelete = false;
    },
    dispose: async () => {
      server.close();
      server.closeAllConnections();
      await once(server, "close");
    },
  };
}

function listFiles(files: Map<string, StoredFile>, query: URLSearchParams): string {
  const prefix = query.get("prefix") ?? "";
  const after = query.get("continuation-token") ?? "";
  const keys = [...files.keys()]
    .map((name) => name.slice(BUCKET_PATH.length + 1))
    .filter((key) => key.startsWith(prefix) && key > after)
    .sort();
  const page = keys.slice(0, PAGE_SIZE);
  const isTruncated = keys.length > page.length;
  const contents = page.map((key) => `<Contents><Key>${escapeXml(encodeURIComponent(key))}</Key></Contents>`);
  const next = isTruncated ? `<NextContinuationToken>${escapeXml(page.at(-1) ?? "")}</NextContinuationToken>` : "";
  return `<ListBucketResult>${contents.join("")}<IsTruncated>${isTruncated}</IsTruncated>${next}</ListBucketResult>`;
}

function deleteFiles(files: Map<string, StoredFile>, body: string, limit: number): string {
  const results = [...body.matchAll(/<Key>([^<]*)<\/Key>/g)].map(([tag, key = ""], index) => {
    if (index >= limit) return `<Error>${tag}<Code>InternalError</Code></Error>`;
    files.delete(`${BUCKET_PATH}/${unescapeXml(key)}`);
    return `<Deleted>${tag}</Deleted>`;
  });
  return `<DeleteResult>${results.join("")}</DeleteResult>`;
}

function escapeXml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll("'", "&apos;");
}

function unescapeXml(text: string): string {
  return text.replaceAll("&apos;", "'").replaceAll("&gt;", ">").replaceAll("&lt;", "<").replaceAll("&amp;", "&");
}

async function isSignatureValid(request: IncomingMessage, url: URL): Promise<boolean> {
  return request.headers.authorization ? isHeaderSignatureValid(request, url) : isUrlSignatureValid(request, url);
}

async function isHeaderSignatureValid(request: IncomingMessage, url: URL): Promise<boolean> {
  const { method = "GET", headers } = request;
  const datetime = headers["x-amz-date"];
  if (typeof datetime !== "string") return false;

  const signedNames = /SignedHeaders=([^,]*)/.exec(headers.authorization ?? "")?.[1]?.split(";") ?? [];
  const signedHeaders = signedNames
    .filter((name) => name !== "host" && name !== "x-amz-date")
    .map((name): [string, string] => [name, String(headers[name])]);
  const expected = await client.sign(url.href, { method, headers: signedHeaders, aws: { datetime } });
  return expected.headers.get("Authorization") === headers.authorization;
}

async function isUrlSignatureValid(request: IncomingMessage, url: URL): Promise<boolean> {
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
