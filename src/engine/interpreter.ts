// Interpréteur pas-à-pas. Le moteur expose `step()` qui exécute UN nœud
// puis met à jour l'état. Le store React orchestre la cadence.

import type { Expr, Programme, Stmt, Value } from "./ast";
import { AlgoError, msg } from "./errors";

export type RuntimeVar = { type: Value["kind"]; value: Value["value"]; updatedStep?: number };
export type ConsoleEntry = { id: number; text: string; line: number };
export type TraceEntry = { id: number; text: string; line: number };

export type Status = "idle" | "running" | "paused" | "awaiting_input" | "error" | "done";

// Frame d'exécution = un curseur dans une liste d'instructions
type Frame =
  | { kind: "block"; stmts: Stmt[]; index: number }
  | { kind: "while"; node: Extract<Stmt, { type: "TantQue" }> };

export interface EngineState {
  programme: Programme;
  stack: Frame[];
  variables: Record<string, RuntimeVar>;
  output: ConsoleEntry[];
  trace: TraceEntry[];
  status: Status;
  error?: { message: string; line?: number };
  pendingInput?: { varName: string; line: number };
  currentLine?: number;
  steps: number;
  maxSteps: number;
  lastUpdatedVar?: string;
  _id: number; // incrémente pour log uniques
}

export function createInitialState(programme: Programme): EngineState {
  return {
    programme,
    stack: [{ kind: "block", stmts: programme, index: 0 }],
    variables: {},
    output: [],
    trace: [],
    status: programme.length === 0 ? "done" : "idle",
    steps: 0,
    maxSteps: 10000,
    currentLine: programme[0]?.line,
    _id: 0,
  };
}

function typeNomFR(k: Value["kind"]): string {
  return { entier: "entier", decimal: "décimal", chaine: "texte", booleen: "booléen" }[k];
}

function valeurFR(v: RuntimeVar | Value): string {
  const val = (v as any).value;
  const kind = (v as any).type ?? (v as any).kind;
  if (kind === "chaine") return `"${val}"`;
  if (kind === "booleen") return val ? "vrai" : "faux";
  return String(val);
}

function evalExpr(expr: Expr, vars: Record<string, RuntimeVar>): Value {
  switch (expr.type) {
    case "Litteral":
      return expr.value;
    case "Variable": {
      const v = vars[expr.name];
      if (!v) throw new AlgoError(msg.variableInconnue(expr.name), expr.line);
      return { kind: v.type, value: v.value } as Value;
    }
    case "Unaire": {
      const x = evalExpr(expr.operande, vars);
      if (expr.op === "-") {
        if (x.kind !== "entier" && x.kind !== "decimal")
          throw new AlgoError(msg.typeIncompatible("-", typeNomFR(x.kind), "rien"), expr.line);
        return { kind: x.kind, value: -(x.value as number) } as Value;
      }
      if (x.kind !== "booleen")
        throw new AlgoError(msg.typeIncompatible("non", typeNomFR(x.kind), "rien"), expr.line);
      return { kind: "booleen", value: !x.value };
    }
    case "Binaire": {
      const a = evalExpr(expr.gauche, vars);
      const b = evalExpr(expr.droite, vars);
      const op = expr.op;

      // Concaténation : & ou + si une opérande est une chaîne
      if (op === "&" || (op === "+" && (a.kind === "chaine" || b.kind === "chaine"))) {
        return { kind: "chaine", value: stringify(a) + stringify(b) };
      }
      if (["+", "-", "*", "/", "mod"].includes(op)) {
        if ((a.kind !== "entier" && a.kind !== "decimal") || (b.kind !== "entier" && b.kind !== "decimal"))
          throw new AlgoError(msg.typeIncompatible(op, typeNomFR(a.kind), typeNomFR(b.kind)), expr.line);
        const x = a.value as number, y = b.value as number;
        let r: number;
        if (op === "+") r = x + y;
        else if (op === "-") r = x - y;
        else if (op === "*") r = x * y;
        else if (op === "/") {
          if (y === 0) throw new AlgoError(msg.divisionParZero(), expr.line);
          r = x / y;
        } else {
          if (y === 0) throw new AlgoError(msg.divisionParZero(), expr.line);
          r = ((x % y) + y) % y;
        }
        const isInt = a.kind === "entier" && b.kind === "entier" && op !== "/";
        return { kind: isInt && Number.isInteger(r) ? "entier" : (op === "/" ? "decimal" : (Number.isInteger(r) ? "entier" : "decimal")), value: r } as Value;
      }
      if (["=", "≠", "<", ">", "≤", "≥"].includes(op)) {
        // comparaisons : nombres ou chaînes
        if (a.kind !== b.kind && !((a.kind === "entier" || a.kind === "decimal") && (b.kind === "entier" || b.kind === "decimal")))
          throw new AlgoError(msg.typeIncompatible(op, typeNomFR(a.kind), typeNomFR(b.kind)), expr.line);
        const x: any = a.value, y: any = b.value;
        const r =
          op === "=" ? x === y :
          op === "≠" ? x !== y :
          op === "<" ? x < y :
          op === ">" ? x > y :
          op === "≤" ? x <= y :
          x >= y;
        return { kind: "booleen", value: r };
      }
      if (op === "et" || op === "ou") {
        if (a.kind !== "booleen" || b.kind !== "booleen")
          throw new AlgoError(msg.typeIncompatible(op, typeNomFR(a.kind), typeNomFR(b.kind)), expr.line);
        return { kind: "booleen", value: op === "et" ? (a.value as boolean) && (b.value as boolean) : (a.value as boolean) || (b.value as boolean) };
      }
      throw new AlgoError(`Opérateur inconnu : ${op}`, expr.line);
    }
  }
}

function stringify(v: Value): string {
  if (v.kind === "booleen") return v.value ? "vrai" : "faux";
  return String(v.value);
}

function currentStmt(state: EngineState): Stmt | null {
  for (let i = state.stack.length - 1; i >= 0; i--) {
    const f = state.stack[i];
    if (f.kind === "block") {
      if (f.index < f.stmts.length) return f.stmts[f.index];
    }
  }
  return null;
}

function unwindFinishedFrames(state: EngineState) {
  while (state.stack.length > 0) {
    const top = state.stack[state.stack.length - 1];
    if (top.kind === "block") {
      if (top.index >= top.stmts.length) {
        state.stack.pop();
        // Si le frame parent est un while → on retourne tester la condition
        const parent = state.stack[state.stack.length - 1];
        if (parent && parent.kind === "while") {
          // boucle : on retournera évaluer en début du prochain step
          return;
        }
        continue;
      }
      return;
    }
    if (top.kind === "while") {
      // Ne devrait pas être au-dessus en pratique
      state.stack.pop();
      continue;
    }
  }
}

function pushTrace(state: EngineState, line: number, text: string) {
  state.trace.push({ id: ++state._id, line, text });
}

function pushOutput(state: EngineState, line: number, text: string) {
  state.output.push({ id: ++state._id, line, text });
}

/** Exécute une seule étape. Retourne un NOUVEL état (immutabilité partielle). */
export function step(prev: EngineState): EngineState {
  if (prev.status === "done" || prev.status === "error" || prev.status === "awaiting_input")
    return prev;

  const state: EngineState = {
    ...prev,
    stack: prev.stack.map((f) => ({ ...f })) as Frame[],
    variables: { ...prev.variables },
    output: prev.output,
    trace: prev.trace,
    lastUpdatedVar: undefined,
  };

  try {
    // Si le sommet est un while → tester la condition
    const top = state.stack[state.stack.length - 1];
    if (top && top.kind === "while") {
      const cond = evalExpr(top.node.condition, state.variables);
      if (cond.kind !== "booleen")
        throw new AlgoError(msg.conditionNonBooleenne(typeNomFR(cond.kind)), top.node.line);
      state.currentLine = top.node.line;
      if (cond.value) {
        pushTrace(state, top.node.line, `Condition vraie → on entre dans la boucle.`);
        state.stack.push({ kind: "block", stmts: top.node.corps, index: 0 });
        state.steps++;
        if (state.steps > state.maxSteps) {
          throw new AlgoError(msg.boucleSuspecte(state.maxSteps), top.node.line);
        }
      } else {
        pushTrace(state, top.node.line, `Condition fausse → on sort de la boucle.`);
        state.stack.pop();
        unwindFinishedFrames(state);
      }
      state.currentLine = currentStmt(state)?.line;
      if (!currentStmt(state)) state.status = "done";
      else state.status = "running";
      return state;
    }

    const stmt = currentStmt(state);
    if (!stmt) {
      state.status = "done";
      state.currentLine = undefined;
      return state;
    }
    state.currentLine = stmt.line;

    // Avance le pointeur du frame courant SAUF pour si/tantque (gérés via push)
    const advanceTop = () => {
      const t = state.stack[state.stack.length - 1];
      if (t && t.kind === "block") t.index++;
      unwindFinishedFrames(state);
    };

    switch (stmt.type) {
      case "Ecrire": {
        const v = evalExpr(stmt.expr, state.variables);
        const txt = stringify(v);
        pushOutput(state, stmt.line, txt);
        pushTrace(state, stmt.line, `Affichage de ${valeurFR({ type: v.kind, value: v.value } as RuntimeVar)}.`);
        advanceTop();
        break;
      }
      case "Lire": {
        pushTrace(state, stmt.line, `Lecture d'une valeur dans « ${stmt.nom} »…`);
        state.pendingInput = { varName: stmt.nom, line: stmt.line };
        state.status = "awaiting_input";
        return state;
      }
      case "Affectation": {
        const v = evalExpr(stmt.expr, state.variables);
        state.variables[stmt.nom] = { type: v.kind, value: v.value, updatedStep: state._id + 1 };
        state.lastUpdatedVar = stmt.nom;
        pushTrace(state, stmt.line, `« ${stmt.nom} » reçoit la valeur ${valeurFR({ type: v.kind, value: v.value } as RuntimeVar)}.`);
        advanceTop();
        break;
      }
      case "Si": {
        const c = evalExpr(stmt.condition, state.variables);
        if (c.kind !== "booleen")
          throw new AlgoError(msg.conditionNonBooleenne(typeNomFR(c.kind)), stmt.line);
        // On consomme le si du frame courant
        const t = state.stack[state.stack.length - 1];
        if (t && t.kind === "block") t.index++;
        if (c.value) {
          pushTrace(state, stmt.line, `Condition vraie → on exécute le bloc « alors ».`);
          state.stack.push({ kind: "block", stmts: stmt.alors, index: 0 });
        } else {
          pushTrace(state, stmt.line, `Condition fausse → on exécute le bloc « sinon ».`);
          state.stack.push({ kind: "block", stmts: stmt.sinon, index: 0 });
        }
        unwindFinishedFrames(state);
        break;
      }
      case "TantQue": {
        // Consommer le while du parent puis pousser un frame while qui sera retesté
        const t = state.stack[state.stack.length - 1];
        if (t && t.kind === "block") t.index++;
        state.stack.push({ kind: "while", node: stmt });
        // Ne pas évaluer ici : la prochaine step() testera la condition.
        break;
      }
    }

    if (!currentStmt(state) && state.stack.every((f) => f.kind === "block" && f.index >= f.stmts.length)) {
      state.status = "done";
      state.currentLine = undefined;
    } else {
      state.status = "running";
      state.currentLine = currentStmt(state)?.line;
    }
  } catch (e) {
    const err = e as AlgoError;
    state.status = "error";
    state.error = { message: err.message, line: err.line };
    pushTrace(state, err.line ?? 0, `❌ ${err.message}`);
  }

  return state;
}

/** Fournit la valeur attendue par un `lire` et reprend l'exécution. */
export function provideInput(prev: EngineState, raw: string): EngineState {
  if (prev.status !== "awaiting_input" || !prev.pendingInput) return prev;
  const { varName, line } = prev.pendingInput;
  const state: EngineState = {
    ...prev,
    variables: { ...prev.variables },
    pendingInput: undefined,
  };
  // Inférence : entier > décimal > booléen > chaîne
  const trimmed = raw.trim();
  let v: Value;
  if (/^-?\d+$/.test(trimmed)) v = { kind: "entier", value: parseInt(trimmed, 10) };
  else if (/^-?\d+\.\d+$/.test(trimmed)) v = { kind: "decimal", value: parseFloat(trimmed) };
  else if (trimmed === "vrai" || trimmed === "faux") v = { kind: "booleen", value: trimmed === "vrai" };
  else v = { kind: "chaine", value: raw };

  state.variables[varName] = { type: v.kind, value: v.value, updatedStep: state._id + 1 };
  state.lastUpdatedVar = varName;
  state.trace = [...state.trace, { id: ++state._id, line, text: `Saisie reçue : « ${varName} » = ${stringify(v)}.` }];

  // Avancer le pointeur après le `lire`
  const top = state.stack[state.stack.length - 1];
  if (top && top.kind === "block") top.index++;
  unwindFinishedFrames(state);

  state.status = currentStmt(state) ? "running" : "done";
  state.currentLine = currentStmt(state)?.line;
  return state;
}
