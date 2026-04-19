import { AlertCircle, CheckCircle2 } from "lucide-react";

interface Props {
  error?: { message: string; line?: number };
  status: string;
}

export function StatusBanner({ error, status }: Props) {
  if (error) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <span className="font-semibold">
            {error.line ? `Ligne ${error.line} : ` : ""}
          </span>
          {error.message}
        </div>
      </div>
    );
  }
  if (status === "done") {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-secondary/30 bg-secondary/10 px-3 py-2 text-sm text-secondary">
        <CheckCircle2 className="h-4 w-4" />
        Algorithme terminé avec succès.
      </div>
    );
  }
  return null;
}
