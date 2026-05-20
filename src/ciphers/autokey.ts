const ALPHABET_SIZE = 26;

/**
 * Encrypts with Autokey cipher.
 *
 * The keystream begins with the provided keyword, then continues with plaintext
 * letters themselves. Mathematically each ciphertext symbol is:
 * C_i = (P_i + K_i) mod 26,
 * where K_i is taken from (keyword + plaintext).
 */
export function encrypt(text: string, key: string): string {
  const primer = normalizeAlphabeticKey(key, "Autokey");
  const plaintextLetters = extractLetters(text);
  const keystream = `${primer}${plaintextLetters}`;

  let letterIndex = 0;
  return [...text]
    .map((char) => {
      if (!/[a-zA-Z]/.test(char)) {
        return char;
      }

      const base = char >= "a" && char <= "z" ? "a".charCodeAt(0) : "A".charCodeAt(0);
      const p = char.toUpperCase().charCodeAt(0) - "A".charCodeAt(0);
      const k = keystream[letterIndex].charCodeAt(0) - "A".charCodeAt(0);
      const c = (p + k) % ALPHABET_SIZE;

      letterIndex += 1;
      return String.fromCharCode(base + c);
    })
    .join("");
}

/**
 * Decrypts Autokey by reconstructing the keystream progressively.
 *
 * We start with keyword letters, compute each plaintext letter using
 * P_i = (C_i - K_i) mod 26, then append recovered plaintext to the keystream so
 * later positions use the correct dynamic key source.
 */
export function decrypt(text: string, key: string): string {
  const primer = normalizeAlphabeticKey(key, "Autokey");
  const recoveredPlaintext: string[] = [];
  let letterIndex = 0;

  return [...text]
    .map((char) => {
      if (!/[a-zA-Z]/.test(char)) {
        return char;
      }

      const base = char >= "a" && char <= "z" ? "a".charCodeAt(0) : "A".charCodeAt(0);
      const c = char.toUpperCase().charCodeAt(0) - "A".charCodeAt(0);
      const keyChar = letterIndex < primer.length ? primer[letterIndex] : recoveredPlaintext[letterIndex - primer.length];
      const k = keyChar.charCodeAt(0) - "A".charCodeAt(0);
      const p = (c - k + ALPHABET_SIZE) % ALPHABET_SIZE;

      const plainUpper = String.fromCharCode("A".charCodeAt(0) + p);
      recoveredPlaintext.push(plainUpper);
      letterIndex += 1;

      return String.fromCharCode(base + p);
    })
    .join("");
}

/**
 * Converts any key to uppercase letters only and verifies it is non-empty.
 */
function normalizeAlphabeticKey(key: string, label: string): string {
  const normalized = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!normalized) {
    throw new Error(`${label} key must contain alphabetic characters.`);
  }
  return normalized;
}

/**
 * Extracts letters from text to build the autokey tail from plaintext symbols.
 */
function extractLetters(text: string): string {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}