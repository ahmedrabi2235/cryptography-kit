const ALPHABET_SIZE = 26;

/**
 * Shifts alphabetic text using Caesar cipher math: C = (P + k) mod 26.
 *
 * Each letter is converted to a number in [0, 25], shifted by key k, then wrapped
 * with modulo 26 so the alphabet cycles (Z goes back to A). Non-letters are kept
 * unchanged so spacing and punctuation remain readable.
 */
export function encrypt(text: string, key: string): string {
  const shift = parseShiftKey(key);
  return shiftText(text, shift);
}

/**
 * Reverses Caesar cipher by subtracting the same key: P = (C - k) mod 26.
 *
 * In modular arithmetic, subtraction is equivalent to adding a negative shift,
 * so we call the same shifter with -k to recover the original plaintext.
 */
export function decrypt(text: string, key: string): string {
  const shift = parseShiftKey(key);
  return shiftText(text, -shift);
}

/**
 * Validates and normalizes the Caesar key to an integer shift.
 */
function parseShiftKey(key: string): number {
  const shift = Number.parseInt(key.trim(), 10);
  if (Number.isNaN(shift)) {
    throw new Error("Caesar key must be an integer (for example: 3 or -2).");
  }

  // Reducing the key modulo 26 keeps large keys equivalent to small shifts.
  return ((shift % ALPHABET_SIZE) + ALPHABET_SIZE) % ALPHABET_SIZE;
}

/**
 * Applies a shift to every alphabetic character while preserving original case.
 */
function shiftText(text: string, shift: number): string {
  return [...text]
    .map((char) => {
      if (!/[a-zA-Z]/.test(char)) {
        return char;
      }

      const base = char >= "a" && char <= "z" ? "a".charCodeAt(0) : "A".charCodeAt(0);
      const position = char.charCodeAt(0) - base;
      const shifted = ((position + shift) % ALPHABET_SIZE + ALPHABET_SIZE) % ALPHABET_SIZE;
      return String.fromCharCode(base + shifted);
    })
    .join("");
}