const HOUR_MS = 3_600_000;

export function findNextTime(timeOfDay: string, now: number): number | undefined {
  const [hours, minutes] = timeOfDay.split(":").map(Number);
  if (hours === undefined || minutes === undefined) return undefined;

  const next = new Date(now);
  next.setHours(hours, minutes, 0, 0);
  if (next.getTime() <= now) next.setDate(next.getDate() + 1);
  return next.getTime();
}

export function suggestTimeOfDay(startsAt: number | undefined, now: number): string {
  const suggested = new Date(startsAt ?? now + HOUR_MS);
  const minutes = startsAt === undefined ? 0 : suggested.getMinutes();
  return [suggested.getHours(), minutes].map((part) => String(part).padStart(2, "0")).join(":");
}
