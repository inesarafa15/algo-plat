// AST du pseudo-code algorithmique en français.

export type Value =
  | { kind: "entier"; value: number }
  | { kind: "decimal"; value: number }
  | { kind: "chaine"; value: string }
  | { kind: "booleen"; value: boolean };

export type BinOp = "+" | "-" | "*" | "/" | "mod" | "&" | "=" | "≠" | "<" | ">" | "≤" | "≥" | "et" | "ou";
export type UnOp = "-" | "non";

export type Expr =
  | { type: "Litteral"; value: Value; line: number }
  | { type: "Variable"; name: string; line: number }
  | { type: "Binaire"; op: BinOp; gauche: Expr; droite: Expr; line: number }
  | { type: "Unaire"; op: UnOp; operande: Expr; line: number };

export type Stmt =
  | { type: "Ecrire"; expr: Expr; line: number }
  | { type: "Lire"; nom: string; line: number }
  | { type: "Affectation"; nom: string; expr: Expr; line: number }
  | { type: "Si"; condition: Expr; alors: Stmt[]; sinon: Stmt[]; line: number; lineFin: number }
  | { type: "TantQue"; condition: Expr; corps: Stmt[]; line: number; lineFin: number };

export type Programme = Stmt[];
