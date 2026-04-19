export interface Exemple {
  id: string;
  titre: string;
  description: string;
  code: string;
}

export const EXEMPLES: Exemple[] = [
  {
    id: "bonjour",
    titre: "Bonjour personnalisé",
    description: "Lit un prénom et affiche un message d'accueil.",
    code: `écrire "Comment t'appelles-tu ?"
lire prenom
écrire "Bonjour " + prenom + " !"`,
  },
  {
    id: "pair-impair",
    titre: "Pair ou impair",
    description: "Détermine si un nombre est pair ou impair.",
    code: `écrire "Donne-moi un nombre :"
lire n
si n mod 2 = 0 alors
  écrire "Le nombre est pair."
sinon
  écrire "Le nombre est impair."
finsi`,
  },
  {
    id: "compte-a-rebours",
    titre: "Compte à rebours",
    description: "Compte de 5 à 1 puis affiche « Décollage ! ».",
    code: `i ← 5
tant que i > 0 faire
  écrire i
  i ← i - 1
fintantque
écrire "Décollage !"`,
  },
];
