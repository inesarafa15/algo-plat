import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EXEMPLES } from "@/engine/examples";
import { encodeCode } from "@/lib/share";
import { ArrowRight, Sigma, Play, Eye, Lightbulb, Code2, GraduationCap, BookOpen } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen gradient-hero">
      <header className="container mx-auto flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary text-primary-foreground shadow-elegant">
            <Sigma className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">AlgoVisu</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/rejoindre">
            <Button variant="outline" size="sm" className="gap-1.5">
              <BookOpen className="h-4 w-4" />
              Élève
            </Button>
          </Link>
          <Link to="/auth">
            <Button size="sm" className="gap-1.5">
              <GraduationCap className="h-4 w-4" />
              Enseignant
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10">
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Lightbulb className="h-3.5 w-3.5" />
            Pour les collégiens, lycéens et leurs profs
          </div>
          <h1 className="mb-4 text-balance text-4xl font-bold leading-tight md:text-5xl">
            Comprends un algorithme <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">en le voyant tourner</span>
          </h1>
          <p className="mb-8 text-lg text-muted-foreground">
            Écris du pseudo-code en français (<code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">écrire</code>, <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">lire</code>, <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">si</code>, <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">tant que</code>) et regarde l'ordinateur l'exécuter pas à pas.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/simulateur">
              <Button size="lg" className="gap-2 gradient-primary text-primary-foreground shadow-elegant hover:opacity-90">
                <Play className="h-4 w-4" /> Démarrer maintenant
              </Button>
            </Link>
            <a href="#exemples">
              <Button size="lg" variant="outline" className="gap-2">
                <Eye className="h-4 w-4" /> Voir les exemples
              </Button>
            </a>
          </div>
        </section>

        {/* Teacher / Student entry points */}
        <section className="mx-auto mt-14 max-w-2xl grid gap-4 sm:grid-cols-2">
          <Link to="/auth" className="group">
            <Card className="p-6 h-full flex flex-col gap-3 border-primary/20 hover:border-primary/50 hover:shadow-elegant transition-smooth cursor-pointer">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-base group-hover:text-primary">Je suis enseignant</h3>
                <p className="text-sm text-muted-foreground mt-1">Créez des séances, donnez des tâches et corrigez les travaux de vos élèves.</p>
              </div>
              <div className="flex items-center gap-1 text-sm font-medium text-primary mt-auto">
                Connexion <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Card>
          </Link>

          <Link to="/rejoindre" className="group">
            <Card className="p-6 h-full flex flex-col gap-3 border-secondary/20 hover:border-secondary/50 hover:shadow-elegant transition-smooth cursor-pointer">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-base group-hover:text-secondary">Je suis élève</h3>
                <p className="text-sm text-muted-foreground mt-1">Entrez le code de séance donné par votre enseignant et accédez à vos tâches.</p>
              </div>
              <div className="flex items-center gap-1 text-sm font-medium text-secondary mt-auto">
                Rejoindre <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Card>
          </Link>
        </section>

        <section className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
          {[
            { icon: Code2, t: "Un langage simple", d: "Mots-clés en français : écrire, lire, si, sinon, tant que, mod…" },
            { icon: Eye, t: "Tout est visible", d: "Console, variables, trace pédagogique et ligne en cours surlignée." },
            { icon: Lightbulb, t: "Erreurs bienveillantes", d: "Messages clairs : variable inconnue, type incompatible, boucle infinie…" },
          ].map((f) => (
            <Card key={f.t} className="p-5 transition-smooth hover:-translate-y-1 hover:shadow-elegant">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-1 font-semibold">{f.t}</h3>
              <p className="text-sm text-muted-foreground">{f.d}</p>
            </Card>
          ))}
        </section>

        <section id="exemples" className="mx-auto mt-20 max-w-5xl">
          <h2 className="mb-2 text-2xl font-bold">Exemples prêts à l'emploi</h2>
          <p className="mb-6 text-muted-foreground">Clique sur un exemple pour l'ouvrir dans le simulateur.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {EXEMPLES.map((ex) => (
              <Link
                key={ex.id}
                to={`/simulateur?c=${encodeCode(ex.code)}`}
                className="group"
              >
                <Card className="flex h-full flex-col p-5 transition-smooth hover:-translate-y-1 hover:border-primary/30 hover:shadow-elegant">
                  <h3 className="mb-1 font-semibold group-hover:text-primary">{ex.titre}</h3>
                  <p className="mb-3 text-sm text-muted-foreground">{ex.description}</p>
                  <pre className="mb-3 flex-1 overflow-hidden rounded-md bg-muted/60 p-2 font-mono text-[11px] leading-snug text-foreground/80">
                    {ex.code.split("\n").slice(0, 5).join("\n")}
                  </pre>
                  <div className="flex items-center gap-1 text-sm font-medium text-primary">
                    Essayer <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <footer className="mx-auto mt-24 max-w-5xl border-t border-border py-6 text-center text-xs text-muted-foreground">
          AlgoVisu · Visualiseur d'algorithmes en français · MVP
        </footer>
      </main>
    </div>
  );
};

export default Index;
