import { useEffect, useRef } from "react";
import type { ConsoleEntry } from "@/engine/interpreter";
import { Terminal } from "lucide-react";

export function Console({ entries }: { entries: ConsoleEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [entries.length]);

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-[hsl(var(--console-bg))] shadow-soft">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 text-xs font-medium text-[hsl(var(--console-fg))]">
        <Terminal className="h-3.5 w-3.5" />
        Console
      </div>
      <div ref={ref} className="flex-1 overflow-auto p-3 font-mono text-sm text-[hsl(var(--console-fg))]">
        {entries.length === 0 && (
          <div className="text-white/30">— La sortie de « écrire » apparaîtra ici —</div>
        )}
        {entries.map((e) => (
          <div key={e.id} className="animate-fade-in-up whitespace-pre-wrap">
            <span className="mr-2 text-white/30">L{e.line}</span>
            {e.text}
          </div>
        ))}
      </div>
    </div>
  );
}
