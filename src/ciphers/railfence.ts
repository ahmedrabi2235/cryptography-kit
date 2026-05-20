/**
 * Encrypts text using Rail Fence transposition.
 *
 * Characters are written in a zigzag across k rails. Ciphertext is produced by
 * reading each rail row-by-row. No substitution occurs; only position changes.
 */
export function encrypt(text: string, key: string): string {
  const rails = parseRailKey(key);
  if (text.length <= 1 || rails >= text.length) {
    return text;
  }

  const fence: string[][] = Array.from({ length: rails }, () => []);
  let row = 0;
  let direction = 1;

  for (const char of text) {
    fence[row].push(char);
    if (row === 0) {
      direction = 1;
    } else if (row === rails - 1) {
      direction = -1;
    }
    row += direction;
  }

  return fence.map((rail) => rail.join("")).join("");
}

/**
 * Decrypts Rail Fence by rebuilding the zigzag path indices first.
 *
 * Step 1: mark which ciphertext positions belong to each rail using the same
 * zigzag traversal pattern.
 * Step 2: fill each rail with the correct number of characters from ciphertext.
 * Step 3: traverse zigzag again to read plaintext in original order.
 */
export function decrypt(text: string, key: string): string {
  const rails = parseRailKey(key);
  if (text.length <= 1 || rails >= text.length) {
    return text;
  }

  const pattern: number[] = [];
  let row = 0;
  let direction = 1;

  for (let i = 0; i < text.length; i += 1) {
    pattern.push(row);
    if (row === 0) {
      direction = 1;
    } else if (row === rails - 1) {
      direction = -1;
    }
    row += direction;
  }

  const counts = Array.from({ length: rails }, () => 0);
  for (const railIndex of pattern) {
    counts[railIndex] += 1;
  }

  const railBuckets: string[][] = Array.from({ length: rails }, () => []);
  let cursor = 0;
  for (let rail = 0; rail < rails; rail += 1) {
    railBuckets[rail] = [...text.slice(cursor, cursor + counts[rail])];
    cursor += counts[rail];
  }

  const railReadIndex = Array.from({ length: rails }, () => 0);
  return pattern
    .map((rail) => {
      const char = railBuckets[rail][railReadIndex[rail]];
      railReadIndex[rail] += 1;
      return char;
    })
    .join("");
}

/**
 * Parses and validates the rail count key.
 */
function parseRailKey(key: string): number {
  const rails = Number.parseInt(key.trim(), 10);
  if (Number.isNaN(rails) || rails < 2) {
    throw new Error("Rail Fence key must be an integer greater than or equal to 2.");
  }
  return rails;
}