export function formatMoment(at: number, now: number): string {
  const time = `at ${formatTimeOfDay(at)}`;
  return formatDay(at) === formatDay(now) ? time : `${formatDay(at)} ${time}`;
}

export function formatTimeOfDay(at: number): string {
  return new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatDay(at: number): string {
  return new Date(at).toLocaleDateString([], { month: "long", day: "numeric" });
}
