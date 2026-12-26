import { AwsClient } from "aws4fetch";

declare const crypto: { subtle: { digest(algorithm: "SHA-256", data: Uint8Array): Promise<ArrayBuffer> } };
declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const btoa: (binary: string) => string;

const EXPIRES_IN_SECONDS = 3600;
const MAX_KEYS_PER_DELETE = 1000;
const MAX_RETRIES = 2;

export interface R2SourceOptions {
  bucketUrl: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export class R2Source {
  private readonly bucketUrl: string;
  private readonly client: AwsClient;

  constructor(options: R2SourceOptions) {
    const { bucketUrl, accessKeyId, secretAccessKey } = options;
    this.bucketUrl = bucketUrl;
    this.client = new AwsClient({
      accessKeyId,
      secretAccessKey,
      service: "s3",
      region: "auto",
      retries: MAX_RETRIES,
    });
  }

  async signPut(key: string, contentType: string): Promise<string> {
    const request = await this.client.sign(this.toUrl(key), {
      method: "PUT",
      headers: { "Content-Type": contentType },
      aws: { signQuery: true, allHeaders: true },
    });
    return request.url;
  }

  async signGet(key: string): Promise<string> {
    const request = await this.client.sign(this.toUrl(key), { method: "GET", aws: { signQuery: true } });
    return request.url;
  }

  async list(prefix: string): Promise<string[]> {
    const keys: string[] = [];
    let continuationToken: string | undefined;
    do {
      const query = `list-type=2&encoding-type=url&prefix=${encodeURIComponent(prefix)}`;
      const position = continuationToken ? `&continuation-token=${encodeURIComponent(continuationToken)}` : "";
      const page = await this.fetchXml(`?${query}${position}`, { method: "GET" }, "ListBucketResult");

      keys.push(...readTags(page, "Key").map(decodeURIComponent));
      continuationToken = readTags(page, "NextContinuationToken")[0];
      if (!continuationToken && readTags(page, "IsTruncated")[0] === "true") {
        throw new Error("File storage returned part of a list without a way to continue it.");
      }
    } while (continuationToken);
    return keys;
  }

  async delete(keys: string[]): Promise<void> {
    for (let start = 0; start < keys.length; start += MAX_KEYS_PER_DELETE) {
      const objects = keys
        .slice(start, start + MAX_KEYS_PER_DELETE)
        .map((key) => `<Object><Key>${escapeXml(key)}</Key></Object>`);
      const body = `<Delete>${objects.join("")}</Delete>`;
      const headers = { "Content-Type": "application/xml", "x-amz-checksum-sha256": await hashToBase64(body) };
      await this.fetchXml("?delete=", { method: "POST", headers, body }, "DeleteResult");
    }
  }

  private async fetchXml(
    query: string,
    init: { method: string; headers?: Record<string, string>; body?: string },
    expectedRoot: string,
  ): Promise<string> {
    const response = await this.client.fetch(`${this.bucketUrl}${query}`, init);
    const xml = await response.text();
    if (!response.ok || !xml.includes(`<${expectedRoot}`) || xml.includes("<Error>")) {
      const code = readTags(xml, "Code")[0] ?? "no error code";
      throw new Error(`File storage did not return a complete ${expectedRoot}: ${response.status}, ${code}.`);
    }
    return xml;
  }

  private toUrl(key: string): string {
    const path = key.split("/").map(encodePathSegment).join("/");
    return `${this.bucketUrl}/${path}?X-Amz-Expires=${EXPIRES_IN_SECONDS}`;
  }
}

function encodePathSegment(segment: string): string {
  return encodeURIComponent(segment).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

async function hashToBase64(text: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(hash)));
}

function readTags(xml: string, name: string): string[] {
  return [...xml.matchAll(new RegExp(`<${name}>([^<]*)</${name}>`, "g"))].map(([, text = ""]) => unescapeXml(text));
}

function escapeXml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function unescapeXml(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}
