// First 4 letters of a NATO alphabet word + 2 digits, e.g. "GOLF42".
// Every word below is truncated (or padded, none need it) to exactly 4
// letters so every generated code is a fixed 6 characters.
const NATO_WORDS = [
  "ALPHA", "BRAVO", "CHARLIE", "DELTA", "ECHO", "FOXTROT", "GOLF", "HOTEL",
  "INDIA", "JULIETT", "KILO", "LIMA", "MIKE", "NOVEMBER", "OSCAR", "PAPA",
  "QUEBEC", "ROMEO", "SIERRA", "TANGO", "UNIFORM", "VICTOR", "WHISKEY",
  "XRAY", "YANKEE", "ZULU",
];

export function generateGroupCode(): string {
  const word = NATO_WORDS[Math.floor(Math.random() * NATO_WORDS.length)];
  const prefix = word.slice(0, 4);
  const digits = Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, "0");
  return `${prefix}${digits}`;
}
