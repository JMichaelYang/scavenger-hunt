export interface TestClock {
  now: () => number;
  advance: (durationMs: number) => void;
}

export function createClock(): TestClock {
  let current = Date.UTC(2030, 5, 1, 12);
  return {
    now: () => current,
    advance: (durationMs) => {
      current += durationMs;
    },
  };
}
