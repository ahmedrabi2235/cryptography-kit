type Position = { row: number; col: number };

/**
 * Encrypts text with Playfair digraph substitution.
 *
 * A 5x5 key square is built from key letters (I/J combined). Plaintext is split
 * into letter pairs. For each pair:
 * 1) Same row -> take letter to the right (cyclic).
 * 2) Same column -> take letter below (cyclic).
 * 3) Rectangle -> swap columns (corners of rectangle).
 */
export function encrypt(text: string, key: string): string {
  const matrix = buildMatrix(key);
  const positionMap = mapPositions(matrix);
  const preparedPairs = createPlaintextPairs(text);

  return preparedPairs
    .map(([a, b]) => transformPair(a, b, matrix, positionMap, "encrypt"))
    .join("");
}

/**
 * Decrypts Playfair using inverse row/column shifts.
 *
 * 1) Same row -> move left.
 * 2) Same column -> move up.
 * 3) Rectangle rule is symmetric, so columns are swapped exactly as in encryption.
 */
export function decrypt(text: string, key: string): string {
  const matrix = buildMatrix(key);
  const positionMap = mapPositions(matrix);
  const cleaned = normalizeLetters(text);

  if (cleaned.length % 2 !== 0) {
    throw new Error("Playfair ciphertext must have an even number of letters.");
  }

  const pairs: Array<[string, string]> = [];
  for (let i = 0; i < cleaned.length; i += 2) {
    pairs.push([cleaned[i], cleaned[i + 1]]);
  }

  return pairs.map(([a, b]) => transformPair(a, b, matrix, positionMap, "decrypt")).join("");
}

/**
 * Builds a 5x5 Playfair matrix by key-first then remaining alphabet letters.
 */
function buildMatrix(key: string): string[][] {
  const normalizedKey = normalizeLetters(key);
  if (!normalizedKey) {
    throw new Error("Playfair key must contain alphabetic characters.");
  }

  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
  const uniqueSequence: string[] = [];

  for (const char of `${normalizedKey}${alphabet}`) {
    if (!uniqueSequence.includes(char)) {
      uniqueSequence.push(char);
    }
  }

  const matrix: string[][] = [];
  for (let i = 0; i < 25; i += 5) {
    matrix.push(uniqueSequence.slice(i, i + 5));
  }

  return matrix;
}

/**
 * Creates digraphs and inserts X between repeated letters, as required by Playfair.
 */
function createPlaintextPairs(text: string): Array<[string, string]> {
  const cleaned = normalizeLetters(text);
  const pairs: Array<[string, string]> = [];

  let i = 0;
  while (i < cleaned.length) {
    const first = cleaned[i];
    const second = cleaned[i + 1];

    if (!second) {
      pairs.push([first, "X"]);
      i += 1;
    } else if (first === second) {
      pairs.push([first, "X"]);
      i += 1;
    } else {
      pairs.push([first, second]);
      i += 2;
    }
  }

  return pairs;
}

/**
 * Normalizes text to Playfair alphabet: uppercase letters only, J merged into I.
 */
function normalizeLetters(input: string): string {
  return input.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
}

/**
 * Creates a lookup table from letter to matrix coordinates for O(1) access.
 */
function mapPositions(matrix: string[][]): Record<string, Position> {
  const map: Record<string, Position> = {};

  for (let row = 0; row < matrix.length; row += 1) {
    for (let col = 0; col < matrix[row].length; col += 1) {
      map[matrix[row][col]] = { row, col };
    }
  }

  return map;
}

/**
 * Applies Playfair pair transformation based on relative geometry in the matrix.
 */
function transformPair(
  first: string,
  second: string,
  matrix: string[][],
  positions: Record<string, Position>,
  mode: "encrypt" | "decrypt",
): string {
  const a = positions[first];
  const b = positions[second];

  if (a.row === b.row) {
    const delta = mode === "encrypt" ? 1 : -1;
    const newA = matrix[a.row][(a.col + delta + 5) % 5];
    const newB = matrix[b.row][(b.col + delta + 5) % 5];
    return `${newA}${newB}`;
  }

  if (a.col === b.col) {
    const delta = mode === "encrypt" ? 1 : -1;
    const newA = matrix[(a.row + delta + 5) % 5][a.col];
    const newB = matrix[(b.row + delta + 5) % 5][b.col];
    return `${newA}${newB}`;
  }

  const newA = matrix[a.row][b.col];
  const newB = matrix[b.row][a.col];
  return `${newA}${newB}`;
}