// Messages d'erreur en français, doux et pédagogiques.

export class AlgoError extends Error {
  constructor(public message: string, public line?: number) {
    super(message);
  }
}

export const msg = {
  inconnu: (mot: string) => `Je ne connais pas l'instruction « ${mot} ». Vérifie l'orthographe.`,
  variableInconnue: (nom: string) => `La variable « ${nom} » n'a pas encore reçu de valeur.`,
  typeIncompatible: (op: string, a: string, b: string) =>
    `Impossible de faire « ${op} » entre un ${a} et un ${b}.`,
  divisionParZero: () => `Division par zéro impossible.`,
  attenduMaisRecu: (attendu: string, recu: string) =>
    `J'attendais ${attendu} mais j'ai trouvé ${recu}.`,
  parentheseManquante: () => `Il manque une parenthèse fermante « ) ».`,
  guillemetManquant: () => `Il manque un guillemet « " » de fin de chaîne.`,
  finsiManquant: () => `Il manque « finsi » pour fermer le « si ».`,
  finTantQueManquant: () => `Il manque « fintantque » pour fermer la boucle.`,
  alorsManquant: () => `Il manque « alors » après la condition du « si ».`,
  faireManquant: () => `Il manque « faire » après la condition de « tant que ».`,
  boucleSuspecte: (n: number) =>
    `La boucle a tourné ${n} fois sans s'arrêter — il y a peut-être une erreur dans la condition.`,
  conditionNonBooleenne: (t: string) =>
    `La condition doit être vrai ou faux, mais c'est un ${t}.`,
  saisieInvalide: (v: string) => `« ${v} » n'est pas une saisie valide.`,
  caractereInattendu: (c: string) => `Caractère inattendu : « ${c} ».`,
};
