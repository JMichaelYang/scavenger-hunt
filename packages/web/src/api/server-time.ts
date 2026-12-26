let offsetMs = 0;

export function serverNow(): number {
  return Date.now() + offsetMs;
}

export function recordServerTime(response: Response, sentAt: number): void {
  const secondStart = Date.parse(response.headers.get("Date") ?? "");
  if (Number.isNaN(secondStart)) return;

  const lowest = secondStart - Date.now();
  const highest = secondStart + 1000 - sentAt;
  offsetMs = Math.max(lowest, Math.min(highest, offsetMs));
}
