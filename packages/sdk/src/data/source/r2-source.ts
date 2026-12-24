import { AwsClient } from "aws4fetch";

const EXPIRES_IN_SECONDS = 3600;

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
    this.client = new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto" });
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
