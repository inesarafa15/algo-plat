// Parser descendant récursif → AST.

import { AlgoError, msg } from "./errors";
import type { Expr, Programme, Stmt } from "./ast";
import { tokenize, type Token } from "./tokenizer";

class Parser {
  pos = 0;
  constructor(private tokens: Token[]) {}

  peek(off = 0) { return this.tokens[this.pos + off]; }
  eat() { return this.tokens[this.pos++]; }
  check(type: string, value?: string) {
    const t = this.peek();
    if (t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    return true;
  }
  match(type: string, value?: string) {
    if (this.check(type, value)) { this.eat(); return true; }
    return false;
  }
  skipNL() { while (this.check("NL")) this.eat(); }

  parseProgramme(): Programme {
    const stmts: Stmt[] = [];
    this.skipNL();
    while (!this.check("EOF")) {
      stmts.push(this.parseStmt());
      this.skipNL();
    }
    return stmts;
  }

  parseStmt(): Stmt {
    const t = this.peek();
    if (t.type === "MOTCLE") {
      if (t.value === "ecrire") return this.parseEcrire();
      if (t.value === "lire") return this.parseLire();
      if (t.value === "si") return this.parseSi();
      if (t.value === "tant") return this.parseTantQue();
      if (t.value === "tantque") return this.parseTantQue();
    }
    if (t.type === "IDENT") return this.parseAffectation();
    throw new AlgoError(msg.inconnu(t.value || t.type), t.line);
  }

  parseEcrire(): Stmt {
    const t = this.eat(); // ecrire
    const expr = this.parseExpr();
    this.expectEOL();
    return { type: "Ecrire", expr, line: t.line };
  }

  parseLire(): Stmt {
    const t = this.eat(); // lire
    if (!this.check("IDENT"))
      throw new AlgoError(msg.attenduMaisRecu("un nom de variable", `« ${this.peek().value} »`), t.line);
    const id = this.eat();
    this.expectEOL();
    return { type: "Lire", nom: id.value, line: t.line };
  }

  parseAffectation(): Stmt {
    const id = this.eat();
    if (!this.check("AFFECT"))
      throw new AlgoError(msg.attenduMaisRecu("« ← » ou « <- »", `« ${this.peek().value} »`), id.line);
    this.eat();
    const expr = this.parseExpr();
    this.expectEOL();
    return { type: "Affectation", nom: id.value, expr, line: id.line };
  }

  parseSi(): Stmt {
    const t = this.eat(); // si
    const cond = this.parseExpr();
    if (!this.match("MOTCLE", "alors")) throw new AlgoError(msg.alorsManquant(), t.line);
    this.expectEOL();
    const alors: Stmt[] = [];
    const sinon: Stmt[] = [];
    while (!this.check("MOTCLE", "sinon") && !this.check("MOTCLE", "finsi") && !this.check("EOF")) {
      alors.push(this.parseStmt());
      this.skipNL();
    }
    if (this.match("MOTCLE", "sinon")) {
      this.expectEOL();
      while (!this.check("MOTCLE", "finsi") && !this.check("EOF")) {
        sinon.push(this.parseStmt());
        this.skipNL();
      }
    }
    if (!this.check("MOTCLE", "finsi")) throw new AlgoError(msg.finsiManquant(), t.line);
    const fin = this.eat();
    this.expectEOL();
    return { type: "Si", condition: cond, alors, sinon, line: t.line, lineFin: fin.line };
  }

  parseTantQue(): Stmt {
    const t = this.eat(); // tant ou tantque
    if (t.value === "tant") {
      if (!this.match("MOTCLE", "que"))
        throw new AlgoError(msg.attenduMaisRecu("« que »", `« ${this.peek().value} »`), t.line);
    }
    const cond = this.parseExpr();
    if (!this.match("MOTCLE", "faire")) throw new AlgoError(msg.faireManquant(), t.line);
    this.expectEOL();
    const corps: Stmt[] = [];
    while (!this.check("MOTCLE", "fintantque") && !this.check("EOF")) {
      corps.push(this.parseStmt());
      this.skipNL();
    }
    if (!this.check("MOTCLE", "fintantque")) throw new AlgoError(msg.finTantQueManquant(), t.line);
    const fin = this.eat();
    this.expectEOL();
    return { type: "TantQue", condition: cond, corps, line: t.line, lineFin: fin.line };
  }

  expectEOL() {
    if (this.check("EOF")) return;
    if (!this.check("NL"))
      throw new AlgoError(msg.attenduMaisRecu("une fin de ligne", `« ${this.peek().value} »`), this.peek().line);
    this.eat();
  }

  // Expressions : ou < et < comparaison < add < mul < unaire < primaire
  parseExpr(): Expr { return this.parseOu(); }

  parseOu(): Expr {
    let g = this.parseEt();
    while (this.check("MOTCLE", "ou")) {
      const op = this.eat();
      const d = this.parseEt();
      g = { type: "Binaire", op: "ou", gauche: g, droite: d, line: op.line };
    }
    return g;
  }
  parseEt(): Expr {
    let g = this.parseComparaison();
    while (this.check("MOTCLE", "et")) {
      const op = this.eat();
      const d = this.parseComparaison();
      g = { type: "Binaire", op: "et", gauche: g, droite: d, line: op.line };
    }
    return g;
  }
  parseComparaison(): Expr {
    let g = this.parseAdd();
    while (this.peek().type === "OP" && ["=", "≠", "<", ">", "≤", "≥"].includes(this.peek().value)) {
      const op = this.eat();
      const d = this.parseAdd();
      g = { type: "Binaire", op: op.value as any, gauche: g, droite: d, line: op.line };
    }
    return g;
  }
  parseAdd(): Expr {
    let g = this.parseMul();
    while (this.peek().type === "OP" && ["+", "-", "&"].includes(this.peek().value)) {
      const op = this.eat();
      const d = this.parseMul();
      g = { type: "Binaire", op: op.value as any, gauche: g, droite: d, line: op.line };
    }
    return g;
  }
  parseMul(): Expr {
    let g = this.parseUnaire();
    while (
      (this.peek().type === "OP" && ["*", "/"].includes(this.peek().value)) ||
      this.check("MOTCLE", "mod")
    ) {
      const op = this.eat();
      const d = this.parseUnaire();
      g = { type: "Binaire", op: op.value as any, gauche: g, droite: d, line: op.line };
    }
    return g;
  }
  parseUnaire(): Expr {
    if (this.peek().type === "OP" && this.peek().value === "-") {
      const op = this.eat();
      const o = this.parseUnaire();
      return { type: "Unaire", op: "-", operande: o, line: op.line };
    }
    if (this.check("MOTCLE", "non")) {
      const op = this.eat();
      const o = this.parseUnaire();
      return { type: "Unaire", op: "non", operande: o, line: op.line };
    }
    return this.parsePrimaire();
  }
  parsePrimaire(): Expr {
    const t = this.peek();
    if (t.type === "NOMBRE") {
      this.eat();
      const n = Number(t.value);
      const isInt = !t.value.includes(".");
      return { type: "Litteral", value: { kind: isInt ? "entier" : "decimal", value: n }, line: t.line };
    }
    if (t.type === "CHAINE") {
      this.eat();
      return { type: "Litteral", value: { kind: "chaine", value: t.value }, line: t.line };
    }
    if (t.type === "MOTCLE" && (t.value === "vrai" || t.value === "faux")) {
      this.eat();
      return { type: "Litteral", value: { kind: "booleen", value: t.value === "vrai" }, line: t.line };
    }
    if (t.type === "IDENT") {
      this.eat();
      return { type: "Variable", name: t.value, line: t.line };
    }
    if (t.type === "PARG") {
      this.eat();
      const e = this.parseExpr();
      if (!this.match("PARD")) throw new AlgoError(msg.parentheseManquante(), t.line);
      return e;
    }
    throw new AlgoError(msg.attenduMaisRecu("une expression", `« ${t.value || t.type} »`), t.line);
  }
}

export function parse(source: string): Programme {
  const tokens = tokenize(source);
  return new Parser(tokens).parseProgramme();
}
