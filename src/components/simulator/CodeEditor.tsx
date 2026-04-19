import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (v: string) => void;
  currentLine?: number;
  errorLine?: number;
  readOnly?: boolean;
}

export function CodeEditor({ value, onChange, currentLine, errorLine, readOnly }: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lines = value.split("\n");

  useEffect(() => {
    if (currentLine && taRef.current) {
      const lineHeight = 24;
      const target = (currentLine - 1) * lineHeight;
      const ta = taRef.current;
      if (target < ta.scrollTop || target > ta.scrollTop + ta.clientHeight - lineHeight * 2) {
        ta.scrollTop = Math.max(0, target - ta.clientHeight / 2);
      }
    }
  }, [currentLine]);

  return (
    <div className="relative h-full overflow-hidden rounded-lg border border-border bg-card font-mono text-sm shadow-soft">
      <div className="flex h-full">
        {/* Gouttière numéros + surbrillance */}
        <div ref={gutterRef} className="relative w-12 shrink-0 select-none border-r border-border bg-muted/40 py-3 text-right text-xs leading-6 text-muted-foreground">
          {lines.map((_, i) => {
            const n = i + 1;
            const active = n === currentLine;
            const error = n === errorLine;
            return (
              <div
                key={i}
                className={cn(
                  "px-2 transition-smooth",
                  active && "bg-[hsl(var(--line-active-bg))] font-bold text-[hsl(var(--line-active))]",
                  error && "bg-destructive/15 font-bold text-destructive"
                )}
              >
                {active ? "▶" : n}
              </div>
            );
          })}
        </div>

        {/* Surbrillance derrière le textarea */}
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-0 py-3" aria-hidden>
            {lines.map((_, i) => {
              const n = i + 1;
              const active = n === currentLine;
              const error = n === errorLine;
              return (
                <div
                  key={i}
                  className={cn(
                    "h-6",
                    active && "bg-[hsl(var(--line-active-bg))] animate-line-pulse",
                    error && "bg-destructive/10"
                  )}
                />
              );
            })}
          </div>
          <textarea
            ref={taRef}
            spellCheck={false}
            readOnly={readOnly}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="relative h-full w-full resize-none bg-transparent px-3 py-3 leading-6 text-foreground outline-none"
            placeholder={`écrire "Bonjour le monde !"`}
          />
        </div>
      </div>
    </div>
  );
}
