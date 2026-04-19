import type { TraceEntry } from "@/engine/interpreter";
import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";

export function TracePanel({ entries }: { entries: TraceEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [entries.length]);

  return (
    <div className="flex h-full flex-col rounded-lg border border-[hsl(var(--trace-border))] bg-[hsl(var(--trace-bg))] shadow-soft">
      <div className="flex items-center gap-2 border-b border-[hsl(var(--trace-border))] px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        Pas à pas
      </div>
      <div ref={ref} className="flex-1 overflow-auto p-2 text-sm">
        {entries.length === 0 && (
          <div className="px-2 py-4 text-muted-foreground">
            Lance l'algorithme pour voir l'explication de chaque étape ici.
          </div>
        )}
        {entries.map((e) => (
          <div key={e.id} className="animate-fade-in-up mb-1 flex gap-2 rounded-md px-2 py-1.5 hover:bg-white/40">
            <span className="mt-0.5 shrink-0 rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary">
              L{e.line}
            </span>
            <span className="text-foreground">{e.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
