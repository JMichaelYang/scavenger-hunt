const STALLED_AFTER_MS = 30_000;

type PutOptions = { signal: AbortSignal; onProgress: (percent: number) => void };

export async function putFile(url: string, file: File, { signal, onProgress }: PutOptions): Promise<void> {
  signal.throwIfAborted();
  const request = new XMLHttpRequest();
  const abort = () => request.abort();
  let stallTimer: ReturnType<typeof setTimeout> | undefined;

  function expectProgress() {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(abort, STALLED_AFTER_MS);
  }

  try {
    await new Promise<void>((resolve, reject) => {
      request.upload.onprogress = ({ loaded, total }) => {
        expectProgress();
        if (total > 0) onProgress((loaded / total) * 100);
      };
      request.onload = () => {
        if (request.status >= 200 && request.status < 300) resolve();
        else reject(new Error(`Storage answered with status ${request.status}`));
      };
      request.onerror = () => reject(new TypeError("The connection dropped during an upload"));
      request.onabort = () => reject(new TypeError("The upload stopped or stalled"));
      signal.addEventListener("abort", abort);

      request.open("PUT", url);
      request.setRequestHeader("Content-Type", file.type);
      expectProgress();
      request.send(file);
    });
  } finally {
    clearTimeout(stallTimer);
    signal.removeEventListener("abort", abort);
  }
}
