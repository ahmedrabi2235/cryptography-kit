import { useMemo, useState } from "react";
import * as caesar from "./ciphers/caesar";
import * as playfair from "./ciphers/playfair";
import * as vigenere from "./ciphers/vigenere";
import * as autokey from "./ciphers/autokey";
import * as vernam from "./ciphers/vernam";
import * as railfence from "./ciphers/railfence";
import * as rowtransposition from "./ciphers/rowtransposition";

type CipherHandler = {
  encrypt: (text: string, key: string) => string;
  decrypt: (text: string, key: string) => string;
  keyHint: string;
  description: string;
};

const CIPHERS: Record<string, CipherHandler> = {
  Caesar: {
    ...caesar,
    keyHint: "Integer shift (example: 3)",
    description: "Single-shift substitution with modular arithmetic over A-Z.",
  },
  Playfair: {
    ...playfair,
    keyHint: "Alphabetic keyword (example: MONARCHY)",
    description: "Digraph substitution using a 5x5 key matrix with I/J combined.",
  },
  Vigenere: {
    ...vigenere,
    keyHint: "Alphabetic key (example: LEMON)",
    description: "Polyalphabetic substitution with repeating keyword shifts.",
  },
  Autokey: {
    ...autokey,
    keyHint: "Alphabetic primer key (example: QUEEN)",
    description: "Vigenere variant where key stream extends using plaintext letters.",
  },
  Vernam: {
    ...vernam,
    keyHint: "Alphabetic key equal to message letter count",
    description: "One-time-pad style modular addition requiring one key letter per letter.",
  },
  "Rail Fence": {
    ...railfence,
    keyHint: "Number of rails (example: 3)",
    description: "Zigzag transposition that rearranges positions without substitution.",
  },
  "Row Transposition": {
    ...rowtransposition,
    keyHint: "Unique digit order key (example: 4312567)",
    description: "Matrix column permutation read by ascending key-digit priority.",
  },
};

const DEFAULT_CIPHER = "Caesar";

export default function App() {
  const [selectedCipher, setSelectedCipher] = useState<string>(DEFAULT_CIPHER);
  const [inputText, setInputText] = useState<string>("");
  const [key, setKey] = useState<string>("");
  const [outputText, setOutputText] = useState<string>("");
  const [error, setError] = useState<string>("");

  const activeCipher = useMemo(() => CIPHERS[selectedCipher], [selectedCipher]);

  const runCipher = (mode: "encrypt" | "decrypt") => {
    setError("");
    try {
      if (!inputText.trim()) {
        throw new Error("Please enter plaintext or ciphertext before running the algorithm.");
      }
      if (!key.trim()) {
        throw new Error("Please provide a key for the selected algorithm.");
      }

      const result =
        mode === "encrypt" ? activeCipher.encrypt(inputText, key) : activeCipher.decrypt(inputText, key);
      setOutputText(result);
    } catch (runError) {
      const message = runError instanceof Error ? runError.message : "Unexpected error occurred.";
      setError(message);
      setOutputText("");
    }
  };

  return (
    <main className="cyber-bg min-h-screen text-slate-100">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-10 sm:px-10">
        <div className="fade-in grid w-full gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div className="space-y-6 self-center">
            <p className="text-sm font-medium uppercase tracking-[0.32em] text-cyan-300">Cryptography Kit</p>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Cryptography Kit
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              A modular classical-cipher lab for encrypting and decrypting text with validated keys, precise
              algorithm logic, and clear output formatting.
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-slate-400">{activeCipher.description}</p>
          </div>

          <div className="panel-glow rounded-2xl border border-slate-700/80 bg-slate-900/70 p-6 backdrop-blur-sm sm:p-7">
            <div className="space-y-5">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Algorithm</span>
                <select
                  className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
                  value={selectedCipher}
                  onChange={(event) => setSelectedCipher(event.target.value)}
                >
                  {Object.keys(CIPHERS).map((cipherName) => (
                    <option key={cipherName} value={cipherName}>
                      {cipherName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Text</span>
                <textarea
                  className="h-32 w-full resize-y rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
                  placeholder="Enter plaintext or ciphertext"
                  value={inputText}
                  onChange={(event) => setInputText(event.target.value)}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Key</span>
                <input
                  className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
                  placeholder={activeCipher.keyHint}
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                />
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => runCipher("encrypt")}
                  className="flex-1 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Encrypt
                </button>
                <button
                  type="button"
                  onClick={() => runCipher("decrypt")}
                  className="flex-1 rounded-lg border border-slate-500 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200"
                >
                  Decrypt
                </button>
              </div>

              {error ? <p className="text-sm text-rose-300">{error}</p> : null}

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Output</span>
                <textarea
                  className="h-32 w-full resize-y rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-cyan-100 outline-none"
                  value={outputText}
                  readOnly
                />
              </label>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
