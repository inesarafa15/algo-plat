import type { RuntimeVar } from "@/engine/interpreter";
import { cn } from "@/lib/utils";
import { Variable } from "lucide-react";

const TYPE_LABEL: Record<RuntimeVar["type"], string> = {
  entier: "entier",
  decimal: "décimal",
  chaine: "texte",
  booleen: "booléen",
};

const TYPE_COLOR: Record<RuntimeVar["type"], string> = {
  entier: "bg-primary/10 text-primary",
  decimal: "bg-primary/10 text-primary",
  chaine: "bg-secondary/15 text-secondary",
  booleen: "bg-accent/15 text-accent-foreground",
};

function formatValue(v: RuntimeVar): string {
  if (v.type === "chaine") return `"${v.value}"`;
  if (v.type === "booleen") return v.value ? "vrai" : "faux";
  return String(v.value);
}

export function VariablesPanel({
  variables,
  lastUpdated,
}: {
  variables: Record<string, RuntimeVar>;
  lastUpdated?: string;
}) {
  const entries = Object.entries(variables);
  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-card shadow-soft">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Variable className="h-3.5 w-3.5" />
        Variables
      </div>
      <div className="flex-1 overflow-auto p-2">
        {entries.length === 0 && (
          <div className="px-2 py-4 text-sm text-muted-foreground">
            Aucune variable pour l'instant. Utilise <code className="rounded bg-muted px-1">x ← 5</code> ou <code className="rounded bg-muted px-1">lire x</code>.
          </div>
        )}
        {entries.map(([name, v]) => (
          <div
            key={name}
            className={cn(
              "mb-1.5 rounded-md border border-border bg-background px-3 py-2 transition-smooth",
              name === lastUpdated && "animate-var-flash border-accent"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-semibold text-foreground">{name}</span>
              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium uppercase", TYPE_COLOR[v.type])}>
                {TYPE_LABEL[v.type]}
              </span>
            </div>
            <div className="mt-1 font-mono text-sm text-foreground">{formatValue(v)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
