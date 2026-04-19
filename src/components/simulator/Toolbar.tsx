import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Play, Pause, StepForward, RotateCcw, Share2, BookOpen, Gauge,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EXEMPLES } from "@/engine/examples";
import { toast } from "sonner";
import { encodeCode } from "@/lib/share";

interface Props {
  status: string;
  onRun: () => void;
  onStep: () => void;
  onPause: () => void;
  onReset: () => void;
  onLoadExample: (code: string) => void;
  vitesse: number;
  setVitesse: (v: number) => void;
  code: string;
}

export function Toolbar({ status, onRun, onStep, onPause, onReset, onLoadExample, vitesse, setVitesse, code }: Props) {
  const enCours = status === "running";
  const fini = status === "done" || status === "error";

  const partager = async () => {
    const url = `${window.location.origin}${window.location.pathname}?c=${encodeCode(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié dans le presse-papiers !");
    } catch {
      toast.error("Impossible de copier le lien.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-soft">
      {enCours ? (
        <Button onClick={onPause} variant="secondary" size="sm" className="gap-1.5">
          <Pause className="h-4 w-4" /> Pause
        </Button>
      ) : (
        <Button onClick={onRun} size="sm" disabled={fini || status === "awaiting_input"} className="gap-1.5 gradient-primary text-primary-foreground hover:opacity-90">
          <Play className="h-4 w-4" /> Lancer
        </Button>
      )}
      <Button onClick={onStep} variant="outline" size="sm" disabled={enCours || fini || status === "awaiting_input"} className="gap-1.5">
        <StepForward className="h-4 w-4" /> Pas à pas
      </Button>
      <Button onClick={onReset} variant="outline" size="sm" className="gap-1.5">
        <RotateCcw className="h-4 w-4" /> Réinitialiser
      </Button>

      <div className="mx-2 hidden h-6 w-px bg-border sm:block" />

      <div className="flex items-center gap-2 rounded-md border border-border bg-background px-2 py-1">
        <Gauge className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">Vitesse</span>
        <div className="w-24">
          <Slider
            value={[1100 - vitesse]}
            min={100}
            max={1050}
            step={50}
            onValueChange={(v) => setVitesse(1100 - v[0])}
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              <BookOpen className="h-4 w-4" /> Exemples
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            {EXEMPLES.map((ex) => (
              <DropdownMenuItem key={ex.id} onClick={() => onLoadExample(ex.code)} className="flex flex-col items-start gap-0.5 py-2">
                <span className="font-medium">{ex.titre}</span>
                <span className="text-xs text-muted-foreground">{ex.description}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button onClick={partager} variant="outline" size="sm" className="gap-1.5">
          <Share2 className="h-4 w-4" /> Partager
        </Button>
      </div>
    </div>
  );
}
