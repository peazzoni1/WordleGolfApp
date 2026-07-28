export type ParsedWordle = {
  puzzleNumber: number;
  guesses: number | null;
  grid: string;
  hardMode: boolean;
};

// "Wordle 1,247 3/6" | "Wordle 1247 X/6" | "Wordle 1,247 3/6*" (hard mode)
const HEADER_RE = /Wordle\s+([\d,]+)\s+([1-6xX])\/6(\*)?/;

// Wordle tile emoji: green/orange (correct), yellow/blue (present), white/black
// (absent). Orange and blue are the high-contrast/colorblind mode variants.
const TILE_CHARS = "\u{1F7E9}\u{1F7E8}\u{2B1C}\u{2B1B}\u{1F7E7}\u{1F7E6}";
const TILE_LINE_RE = new RegExp(`^[${TILE_CHARS}️]+$`, "u");
const TILE_CHAR_RE = new RegExp(`[${TILE_CHARS}]`, "gu");

const WORD_LENGTH = 5;

/**
 * Parses a pasted Wordle share text into its puzzle number, guess count, and
 * emoji grid. Returns null if the text doesn't look like a valid share or the
 * grid's row count doesn't match the reported guess count.
 */
export function parseWordleShare(text: string): ParsedWordle | null {
  if (!text) return null;

  const headerMatch = text.match(HEADER_RE);
  if (!headerMatch) return null;

  const puzzleNumber = parseInt(headerMatch[1].replace(/,/g, ""), 10);
  if (!Number.isFinite(puzzleNumber) || puzzleNumber <= 0) return null;

  const guessesRaw = headerMatch[2];
  const hardMode = headerMatch[3] === "*";
  const failed = /x/i.test(guessesRaw);
  const guesses = failed ? null : parseInt(guessesRaw, 10);

  const rows = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && TILE_LINE_RE.test(line));

  if (rows.length === 0) return null;

  // Every row must be a full word of tiles, and the number of rows must
  // match the reported result (6 rows for a failed puzzle).
  const expectedRows = guesses ?? 6;
  if (rows.length !== expectedRows) return null;

  const everyRowComplete = rows.every(
    (row) => (row.match(TILE_CHAR_RE)?.length ?? 0) === WORD_LENGTH
  );
  if (!everyRowComplete) return null;

  return {
    puzzleNumber,
    guesses,
    grid: rows.join("\n"),
    hardMode,
  };
}
