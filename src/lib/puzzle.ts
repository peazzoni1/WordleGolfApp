// Wordle #1 was June 19, 2021. Puzzle numbers increment once per UTC day
// after that so the count stays consistent between server and client.
const EPOCH_UTC_MS = Date.UTC(2021, 5, 19);
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getCurrentPuzzleNumber(now: Date = new Date()): number {
  const todayUtcMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const daysSinceEpoch = Math.floor((todayUtcMs - EPOCH_UTC_MS) / MS_PER_DAY);
  return daysSinceEpoch + 1;
}
