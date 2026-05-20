const ALPHABET_SIZE = 26;

/**
 * Encrypts text using Vigenere polyalphabetic substitution.
 *
 * For each plaintext letter P_i and repeating key letter K_i:
 * C_i = (P_i + K_i) mod 26.
 * Because K_i changes with position, identical plaintext letters can encrypt to
 * different ciphertext letters, which is stronger than a single-shift Caesar key.
 */
export function encrypt(text: string, key: string): string {
  const normalizedKey = normalizeAlphabeticKey(key, "Vigenere");
  return transformWithKey(text, normalizedKey, "encrypt");
}

/**
 * Decrypts Vigenere ciphertext by reversing the modular addition:
 * P_i = (C_i - K_i) mod 26.
 */
export function decrypt(text: string, key: string): string {
  const normalizedKey = normalizeAlphabeticKey(key, "Vigenere");
  return transformWithKey(text, normalizedKey, "decrypt");
}

/**
 * Keeps only letters and converts to uppercase so key indexing is predictable.
 */
function normalizeAlphabeticKey(key: string, label: string): string {
  const normalized = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (!normalized) {
    throw new Error(`${label} key must contain at least one alphabetic character.`);
  }
  return normalized;
}

/**
 * Shared Vigenere transform used by both encryption and decryption.
 */
function transformWithKey(text: string, key: string, mode: "encrypt" | "decrypt"): string {
  let keyIndex = 0;

  return [...text]
    .map((char) => {
      if (!/[a-zA-Z]/.test(char)) {
        return char;
      }

      const base = char >= "a" && char <= "z" ? "a".charCodeAt(0) : "A".charCodeAt(0);
      const textValue = char.toUpperCase().charCodeAt(0) - "A".charCodeAt(0);
      const keyValue = key[keyIndex % key.length].charCodeAt(0) - "A".charCodeAt(0);

      const shifted =
        mode === "encrypt"
          ? (textValue + keyValue) % ALPHABET_SIZE
          : (textValue - keyValue + ALPHABET_SIZE) % ALPHABET_SIZE;

      keyIndex += 1;
      return String.fromCharCode(base + shifted);
    })
    .join("");
}