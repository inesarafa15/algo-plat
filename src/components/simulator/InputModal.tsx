import { useEffect, useState } from "react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Keyboard } from "lucide-react";

interface Props {
  varName?: string;
  onSubmit: (value: string) => void;
}

export function InputModal({ varName, onSubmit }: Props) {
  const [val, setVal] = useState("");
  useEffect(() => { if (varName) setVal(""); }, [varName]);

  if (!varName) return null;

  const valider = () => {
    onSubmit(val);
    setVal("");
  };

  return (
    <Dialog open={!!varName}>
      <DialogContent className="sm:max-w-md" onEscapeKeyDown={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary" />
            Saisie demandée
          </DialogTitle>
          <DialogDescription>
            L'algorithme attend une valeur pour la variable{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">{varName}</code>.
          </DialogDescription>
        </DialogHeader>
        <Input
          autoFocus
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") valider(); }}
          placeholder="Tape ta réponse puis Entrée…"
          className="font-mono"
        />
        <DialogFooter>
          <Button onClick={valider} className="gradient-primary text-primary-foreground">
            Valider
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
