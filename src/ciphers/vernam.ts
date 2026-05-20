const ALPHABET_SIZE = 26;

/**
 * Encrypts using Vernam-style modular addition over A-Z.
 *
 * For each letter pair, C_i = (P_i + K_i) mod 26.
 * This implementation expects the key to provide one letter per plaintext letter
 * (ignoring spaces/punctuation), matching one-time-pad teaching conventions.
 */
export function encrypt(text: string, key: string): string {
  const normalizedKey = normalizeAlphabeticKey(key);
  validateKeyLength(text, normalizedKey);
  return transform(text, normalizedKey, "encrypt");
}

/**
 * Decrypts Vernam cipher by modular subtraction:
 * P_i = (C_i - K_i) mod 26.
 */
export function decrypt(text: string, key: string): string {
  const normalizedKey = normalizeAlphabeticKey(key);
  validateKeyLength(text, normalizedKey);
  return transform(text, normalizedKey, "decrypt");
}

/**
 * Removes non-letter characters from key and normalizes to uppercase.
 */
function normalizeAlphabeticKey(key: string): string {
  const normalized = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!normalized) {
    throw new Error("Vernam key must contain alphabetic characters.");
  }
  return normalized;
}

/**
 * Enforces one-key-letter-per-message-letter requirement for deterministic decode.
 */
function validateKeyLength(text: string, key: string): void {
  const letterCount = [...text].filter((char) => /[a-zA-Z]/.test(char)).length;
  if (letterCount === 0) {
    throw new Error("Input text must contain at least one alphabetic character.");
  }
  if (key.length !== letterCount) {
    throw new Error(`Vernam key must have exactly ${letterCount} letters for this message.`);
  }
}

/**
 * Shared Vernam transform that processes only letters and leaves symbols untouched.
 */
function transform(text: string, key: string, mode: "encrypt" | "decrypt"): string {
  let keyIndex = 0;

  return [...text]
    .map((char) => {
      if (!/[a-zA-Z]/.test(char)) {
        return char;
      }

      const base = char >= "a" && char <= "z" ? "a".charCodeAt(0) : "A".charCodeAt(0);
      const t = char.toUpperCase().charCodeAt(0) - "A".charCodeAt(0);
      const k = key[keyIndex].charCodeAt(0) - "A".charCodeAt(0);
      const result =
        mode === "encrypt" ? (t + k) % ALPHABET_SIZE : (t - k + ALPHABET_SIZE) % ALPHABET_SIZE;

      keyIndex += 1;
      return String.fromCharCode(base + result);
    })
    .join("");
}