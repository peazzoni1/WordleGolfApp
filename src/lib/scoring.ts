export const FAILED_SORT_VALUE = 7;

/** Value used for sorting: X (failed) sorts after every real guess count. */
export function sortableGuesses(guesses: number | null): number {
  return guesses ?? FAILED_SORT_VALUE;
}

export function formatScore(guesses: number | null): string {
  return `${guesses ?? "X"}/6`;
}

const MEDALS = ["🥇", "🥈", "🥉"];

/** Medal emoji for the top 3 ranks, otherwise the numeric rank (e.g. "#4"). */
export function getRankLabel(rankIndex: number): string {
  return MEDALS[rankIndex] ?? `#${rankIndex + 1}`;
}
