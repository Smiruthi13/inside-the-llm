export type Token = { id: number; text: string };

/** Real o200k_base output for the opening sentence, so the first paint needs no vocabulary download. */
export const DEFAULT_SENTENCE = "Unbelievably, tokenization splits words into pieces!";
export const DEFAULT_TOKENS: Token[] = [
  { id: 2265, text: "Un" },
  { id: 9880, text: "bel" },
  { id: 153516, text: "ievably" },
  { id: 11, text: "," },
  { id: 6602, text: " token" },
  { id: 2860, text: "ization" },
  { id: 76848, text: " splits" },
  { id: 6391, text: " words" },
  { id: 1511, text: " into" },
  { id: 12762, text: " pieces" },
  { id: 0, text: "!" },
];

export const MAX_INPUT = 120;

/** Loads the genuine GPT-4o vocabulary on first use (about 1 MB compressed). */
export async function tokenize(text: string): Promise<Token[]> {
  const { encode, decode } = await import("gpt-tokenizer/encoding/o200k_base");
  return encode(text, { disallowedSpecial: new Set() }).map((id) => ({ id, text: decode([id]) }));
}

/** Makes spaces visible and flags tokens that are only part of a character (common with emoji). */
export function showToken(text: string): string {
  if (text.includes("\uFFFD")) return "◌ part";
  return text.replace(/\n/g, "↵").replace(/ /g, "·");
}

/** Two paper tones, so neighbouring pieces read apart without the colour seeming to mean something. */
export const TOKEN_COLORS = ["#e9e4d8", "#cfc8b8"];
export const tokenColor = (i: number) => TOKEN_COLORS[i % TOKEN_COLORS.length];
