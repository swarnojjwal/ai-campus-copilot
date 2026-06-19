export const GEMINI_KEYS = [
  process.env.GEMINI_API_KEY_1,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4,
].filter(
  (key): key is string =>
    typeof key === "string" && key.trim().length > 0
);

let currentKeyIndex = 0;

export function getGeminiKey(): string | null {
  if (GEMINI_KEYS.length === 0) {
    return null;
  }

  const key = GEMINI_KEYS[currentKeyIndex];

  currentKeyIndex =
    (currentKeyIndex + 1) % GEMINI_KEYS.length;

  return key;
}