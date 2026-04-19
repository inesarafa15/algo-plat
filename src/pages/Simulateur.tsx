import { useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useSimulateurStore } from "@/store/useSimulateurStore";
import { CodeEditor } from "@/components/simulator/CodeEditor";
import { Console } from "@/components/simulator/Console";
import { VariablesPanel } from "@/components/simulator/VariablesPanel";
import { TracePanel } from "@/components/simulator/TracePanel";
import { Toolbar } from "@/components/simulator/Toolbar";
import { InputModal } from "@/components/simulator/InputModal";
import { StatusBanner } from "@/components/simulator/StatusBanner";
import { decodeCode } from "@/lib/share";
import { EXEMPLES } from "@/engine/examples";
import { ArrowLeft, Sigma } from "lucide-react";

const Simulateur = () => {
  const [params] = useSearchParams();
  const {
    code, state, parseError, vitesse,
    setCode, setVitesse, reinitialiser, pas, lancer, pause, fournirEntree,
  } = useSimulateurStore();

  // Charge depuis URL ou exemple par défaut, une seule fois
  useEffect(() => {
    if (code) return;
    const c = params.get("c");
    if (c) {
      const decoded = decodeCode(c);
      if (decoded) { setCode(decoded); return; }
    }
    setCode(EXEMPLES[0].code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const errorLine = state?.error?.line ?? parseError?.line;
  const currentLine = state?.currentLine;
  const error = state?.error ?? parseError ?? undefined;

  return (
    <div className="flex h-screen flex-col gradient-hero">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border bg-card/80 px-4 py-3 backdrop-blur">
        <Link to="/" className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-smooth hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Accueil
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md gradient-primary text-primary-foreground shadow-elegant">
            <Sigma className="h-4 w-4" />
          </div>
          <h1 className="font-semibold">AlgoVisu — Simulateur</h1>
        </div>
        <div className="text-xs text-muted-foreground">
          {state && state.steps > 0 && <span>Pas : {state.steps} / {state.maxSteps}</span>}
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-3 overflow-hidden p-3">
        <Toolbar
          status={state?.status ?? "idle"}
          onRun={lancer}
          onPause={pause}
          onStep={pas}
          onReset={reinitialiser}
          onLoadExample={(c) => setCode(c)}
          vitesse={vitesse}
          setVitesse={setVitesse}
          code={code}
        />

        {error && <StatusBanner error={error} status={state?.status ?? "idle"} />}
        {!error && state?.status === "done" && <StatusBanner status="done" />}

        {/* Layout 3 colonnes */}
        <div className="grid flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-12">
          <div className="lg:col-span-5 h-full overflow-hidden">
            <CodeEditor
              value={code}
              onChange={setCode}
              currentLine={currentLine}
              errorLine={errorLine}
            />
          </div>
          <div className="lg:col-span-4 flex h-full flex-col gap-3 overflow-hidden">
            <div className="h-1/2 min-h-0">
              <Console entries={state?.output ?? []} />
            </div>
            <div className="h-1/2 min-h-0">
              <TracePanel entries={state?.trace ?? []} />
            </div>
          </div>
          <div className="lg:col-span-3 h-full overflow-hidden">
            <VariablesPanel
              variables={state?.variables ?? {}}
              lastUpdated={state?.lastUpdatedVar}
            />
          </div>
        </div>
      </div>

      <InputModal
        varName={state?.status === "awaiting_input" ? state.pendingInput?.varName : undefined}
        onSubmit={fournirEntree}
      />
    </div>
  );
};

export default Simulateur;
