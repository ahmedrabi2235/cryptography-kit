/**
 * Encrypts with Row Transposition cipher.
 *
 * Plaintext is written row-wise into a matrix with N columns, where N is key
 * length. Columns are then read in the ascending order of key digits.
 */
export function encrypt(text: string, key: string): string {
  const order = parseKeyOrder(key);
  const columns = order.length;
  const rows = Math.ceil(text.length / columns);
  const paddedText = text.padEnd(rows * columns, "X");

  const grid: string[][] = [];
  for (let r = 0; r < rows; r += 1) {
    grid.push([...paddedText.slice(r * columns, (r + 1) * columns)]);
  }

  let ciphertext = "";
  for (const colIndex of order) {
    for (let r = 0; r < rows; r += 1) {
      ciphertext += grid[r][colIndex];
    }
  }

  return ciphertext;
}

/**
 * Decrypts by inverting the column permutation.
 *
 * Since encryption reads full columns in sorted-key order, decryption fills those
 * same columns first, then reads the matrix row-wise to recover plaintext order.
 */
export function decrypt(text: string, key: string): string {
  const order = parseKeyOrder(key);
  const columns = order.length;

  if (text.length % columns !== 0) {
    throw new Error("Ciphertext length must be divisible by key length for row transposition.");
  }

  const rows = text.length / columns;
  const grid: string[][] = Array.from({ length: rows }, () => Array.from({ length: columns }, () => ""));

  let cursor = 0;
  for (const colIndex of order) {
    for (let r = 0; r < rows; r += 1) {
      grid[r][colIndex] = text[cursor];
      cursor += 1;
    }
  }

  const plaintext = grid.map((row) => row.join("")).join("");
  return plaintext.replace(/X+$/g, "");
}

/**
 * Converts a numeric key like 4312567 into zero-based column order indices.
 *
 * Example: key digits [4,3,1,2] sort to [1,2,3,4], so read column indices [2,3,1,0].
 */
function parseKeyOrder(key: string): number[] {
  const cleaned = key.trim();
  if (!/^\d+$/.test(cleaned) || cleaned.length < 2) {
    throw new Error("Row Transposition key must be at least two digits (example: 4312567).");
  }

  const digits = [...cleaned].map((char) => Number.parseInt(char, 10));
  const uniqueCount = new Set(digits).size;
  if (uniqueCount !== digits.length) {
    throw new Error("Row Transposition key digits must not repeat.");
  }

  return digits
    .map((digit, index) => ({ digit, index }))
    .sort((a, b) => a.digit - b.digit)
    .map((entry) => entry.index);
}