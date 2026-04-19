import { create } from "zustand";
import { parse } from "@/engine/parser";
import { createInitialState, provideInput, step, type EngineState } from "@/engine/interpreter";
import { AlgoError } from "@/engine/errors";

interface SimulateurStore {
  code: string;
  state: EngineState | null;
  parseError: { message: string; line?: number } | null;
  vitesse: number; // ms par step
  autoTimer: number | null;

  setCode: (c: string) => void;
  setVitesse: (v: number) => void;
  reinitialiser: () => void;
  pas: () => void;
  lancer: () => void;
  pause: () => void;
  fournirEntree: (v: string) => void;
}

const VIDE: EngineState = {
  programme: [],
  stack: [],
  variables: {},
  output: [],
  trace: [],
  status: "idle",
  steps: 0,
  maxSteps: 10000,
  _id: 0,
};

function compiler(code: string): { state: EngineState; error: { message: string; line?: number } | null } {
  try {
    const prog = parse(code);
    return { state: createInitialState(prog), error: null };
  } catch (e) {
    const err = e as AlgoError;
    return { state: VIDE, error: { message: err.message, line: err.line } };
  }
}

export const useSimulateurStore = create<SimulateurStore>((set, get) => ({
  code: "",
  state: VIDE,
  parseError: null,
  vitesse: 400,
  autoTimer: null,

  setCode: (c) => {
    const { state, error } = compiler(c);
    const t = get().autoTimer;
    if (t) { clearInterval(t); }
    set({ code: c, state, parseError: error, autoTimer: null });
  },

  setVitesse: (v) => set({ vitesse: v }),

  reinitialiser: () => {
    const { state, error } = compiler(get().code);
    const t = get().autoTimer;
    if (t) clearInterval(t);
    set({ state, parseError: error, autoTimer: null });
  },

  pas: () => {
    const s = get().state;
    if (!s || s.status === "done" || s.status === "error" || s.status === "awaiting_input") return;
    set({ state: step(s) });
  },

  lancer: () => {
    if (get().autoTimer) return;
    const tick = () => {
      const s = get().state;
      if (!s) return;
      if (s.status === "done" || s.status === "error" || s.status === "awaiting_input") {
        const t = get().autoTimer;
        if (t) clearInterval(t);
        set({ autoTimer: null });
        return;
      }
      set({ state: step(s) });
    };
    const id = window.setInterval(tick, get().vitesse);
    set({ autoTimer: id });
  },

  pause: () => {
    const t = get().autoTimer;
    if (t) clearInterval(t);
    set({ autoTimer: null });
  },

  fournirEntree: (v) => {
    const s = get().state;
    if (!s) return;
    const newState = provideInput(s, v);
    set({ state: newState });
    // Reprend l'exécution automatique si elle n'est pas terminée
    if (newState.status === "running" && !get().autoTimer) {
      get().lancer();
    }
  },
}));
