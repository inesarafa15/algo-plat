// Tokenizer ligne par ligne. Les sauts de ligne sont significatifs.

import { AlgoError, msg } from "./errors";

export type TokenType =
  | "MOTCLE" | "IDENT" | "NOMBRE" | "CHAINE"
  | "OP" | "AFFECT" | "PARG" | "PARD"
  | "NL" | "EOF";

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  col: number;
}

// Normalise les variantes : accents optionnels, opérateurs ASCII / Unicode.
const MOTS_CLES = new Set([
  "ecrire", "écrire", "lire",
  "si", "alors", "sinon", "finsi",
  "tant", "que", "tantque", "faire", "fintantque", "fintant",
  "vrai", "faux", "et", "ou", "non", "mod",
]);

function normaliserMotCle(s: string): string {
  const t = s.toLowerCase();
  if (t === "écrire") return "ecrire";
  if (t === "fintant") return "fintantque";
  return t;
}

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const lines = source.split(/\r?\n/);

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const lineNo = li + 1;
    let i = 0;

    while (i < line.length) {
      const c = line[i];

      // Espaces
      if (c === " " || c === "\t") { i++; continue; }

      // Commentaires : // ou #
      if (c === "/" && line[i + 1] === "/") break;
      if (c === "#") break;

      // Chaînes
      if (c === '"') {
        const start = i;
        i++;
        let str = "";
        while (i < line.length && line[i] !== '"') {
          if (line[i] === "\\" && i + 1 < line.length) {
            const n = line[i + 1];
            str += n === "n" ? "\n" : n === "t" ? "\t" : n;
            i += 2;
          } else {
            str += line[i++];
          }
        }
        if (i >= line.length) throw new AlgoError(msg.guillemetManquant(), lineNo);
        i++; // ferme "
        tokens.push({ type: "CHAINE", value: str, line: lineNo, col: start });
        continue;
      }

      // Nombres
      if (/[0-9]/.test(c)) {
        const start = i;
        let n = "";
        while (i < line.length && /[0-9]/.test(line[i])) n += line[i++];
        if (line[i] === "." && /[0-9]/.test(line[i + 1] ?? "")) {
          n += line[i++];
          while (i < line.length && /[0-9]/.test(line[i])) n += line[i++];
        }
        tokens.push({ type: "NOMBRE", value: n, line: lineNo, col: start });
        continue;
      }

      // Identifiants / mots-clés
      if (/[A-Za-zÀ-ÿ_]/.test(c)) {
        const start = i;
        let id = "";
        while (i < line.length && /[A-Za-zÀ-ÿ0-9_]/.test(line[i])) id += line[i++];
        const norm = normaliserMotCle(id);
        if (MOTS_CLES.has(norm)) {
          tokens.push({ type: "MOTCLE", value: norm, line: lineNo, col: start });
        } else {
          tokens.push({ type: "IDENT", value: id, line: lineNo, col: start });
        }
        continue;
      }

      // Affectation : <- ou ←
      if (c === "←") {
        tokens.push({ type: "AFFECT", value: "←", line: lineNo, col: i });
        i++; continue;
      }
      if (c === "<" && line[i + 1] === "-") {
        tokens.push({ type: "AFFECT", value: "←", line: lineNo, col: i });
        i += 2; continue;
      }

      // Opérateurs comparaison multi-char
      if (c === "<" && line[i + 1] === "=") { tokens.push({ type: "OP", value: "≤", line: lineNo, col: i }); i += 2; continue; }
      if (c === ">" && line[i + 1] === "=") { tokens.push({ type: "OP", value: "≥", line: lineNo, col: i }); i += 2; continue; }
      if (c === "!" && line[i + 1] === "=") { tokens.push({ type: "OP", value: "≠", line: lineNo, col: i }); i += 2; continue; }
      if (c === "<" && line[i + 1] === ">") { tokens.push({ type: "OP", value: "≠", line: lineNo, col: i }); i += 2; continue; }
      if (c === "=" && line[i + 1] === "=") { tokens.push({ type: "OP", value: "=", line: lineNo, col: i }); i += 2; continue; }

      if ("+-*/&=<>≤≥≠".includes(c)) {
        tokens.push({ type: "OP", value: c, line: lineNo, col: i });
        i++; continue;
      }
      if (c === "(") { tokens.push({ type: "PARG", value: "(", line: lineNo, col: i }); i++; continue; }
      if (c === ")") { tokens.push({ type: "PARD", value: ")", line: lineNo, col: i }); i++; continue; }

      throw new AlgoError(msg.caractereInattendu(c), lineNo);
    }

    tokens.push({ type: "NL", value: "\n", line: lineNo, col: line.length });
  }

  tokens.push({ type: "EOF", value: "", line: lines.length, col: 0 });
  return tokens;
}
