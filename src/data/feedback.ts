import type { Feedback, Priority, Sentiment, ThemeKey } from "../lib/types";

export const THEME_META: Record<ThemeKey, { label: string; keywords: string[]; action: string }> = {
  delais: { label: "Délais de réponse", keywords: ["attente", "délai", "delai", "attendre", "réponse", "reponse", "rapide", "longtemps", "retard", "relance", "plusieurs fois"], action: "Mettre en place un suivi et un rappel automatiques." },
  facturation: { label: "Compréhension de facture", keywords: ["facture", "paiement", "prélèvement", "prelevement", "montant", "tarif", "abonnement", "prix", "hausse"], action: "Clarifier et détailler les explications de facturation." },
  support: { label: "Qualité du support", keywords: ["conseiller", "service client", "appel", "téléphone", "telephone", "aide", "transfert"], action: "Réduire les transferts et outiller les conseillers." },
  suivi: { label: "Suivi de dossier", keywords: ["dossier", "suivi", "information", "statut", "nouvelle", "avancement", "confirmation"], action: "Envoyer des notifications de suivi automatiques." },
  installation: { label: "Installation", keywords: ["installation", "technicien", "rendez-vous", "équipement", "equipement", "box", "branchement"], action: "Préciser les créneaux et notifier le rendez-vous." },
  application: { label: "Application mobile", keywords: ["application", "mobile", "connexion", "bug", "interface", "espace client", "fonctionnalité", "fonctionnalite", "appli"], action: "Améliorer la navigation et la stabilité de l'appli." },
  reclamation: { label: "Réclamation", keywords: ["réclamation", "reclamation", "problème", "probleme", "erreur", "plainte", "insatisfait", "mécontent", "mecontent", "remboursement"], action: "Unifier le dossier client et accélérer le traitement." },
  autre: { label: "Autre", keywords: [], action: "Analyser le retour au cas par cas." },
};

type Tpl = { text: string; sent: Sentiment; score: number };
const POS = (t: string, sent: Sentiment = "positif"): Tpl => ({ text: t, sent, score: 5 });
const POS4 = (t: string, sent: Sentiment = "positif"): Tpl => ({ text: t, sent, score: 4 });
const NEU = (t: string): Tpl => ({ text: t, sent: "neutre", score: 3 });
const NEG = (t: string, sent: Sentiment, score = 2): Tpl => ({ text: t, sent, score });

const TEMPLATES: Record<Exclude<ThemeKey, "autre">, { pos: Tpl[]; neu: Tpl[]; neg: Tpl[] }> = {
  delais: {
    pos: [POS("Réponse très rapide, j'ai été agréablement surpris."), POS4("Mon problème a été traité en quelques minutes.", "soulagement"), POS("Délai de traitement vraiment court, merci.")],
    neu: [NEU("Le délai était correct, sans plus."), NEU("J'ai attendu un peu mais c'était acceptable.")],
    neg: [NEG("J'ai dû appeler trois fois pour avoir une réponse concernant ma demande.", "frustration", 1), NEG("L'attente téléphonique est beaucoup trop longue.", "frustration", 1), NEG("Toujours pas de retour après plusieurs relances.", "frustration", 2), NEG("Le temps d'attente avant d'avoir un conseiller est interminable.", "colere", 1), NEG("Délai de réponse vraiment trop long, c'est frustrant.", "frustration", 2), NEG("Plusieurs jours sans nouvelle de ma demande.", "frustration", 2)],
  },
  facturation: {
    pos: [POS("Facture claire et bien détaillée, rien à dire."), POS4("J'ai enfin compris le détail de mon abonnement.", "soulagement")],
    neu: [NEU("La facture est correcte mais peu lisible."), NEU("Le montant correspond, la présentation pourrait être plus claire.")],
    neg: [NEG("Je ne comprends pas pourquoi ma facture a augmenté ce mois-ci.", "confusion", 2), NEG("Le prélèvement ne correspond pas à mon abonnement.", "confusion", 1), NEG("Impossible de comprendre le détail de ma facture.", "confusion", 2), NEG("Une hausse de tarif sans aucune explication.", "colere", 1), NEG("Ma facture contient des montants que je ne reconnais pas.", "inquietude", 2)],
  },
  support: {
    pos: [POS("Le conseiller a été très clair et mon problème a été résolu rapidement."), POS("Conseiller à l'écoute et compétent, très bonne expérience."), POS4("Bon accueil, on m'a bien aidé.")],
    neu: [NEU("Le conseiller a fait le nécessaire, sans plus."), NEU("Réponse correcte mais un peu impersonnelle.")],
    neg: [NEG("On m'a transféré plusieurs fois sans résoudre mon problème.", "frustration", 1), NEG("Le conseiller n'a pas su répondre à ma question.", "frustration", 2), NEG("J'ai dû tout réexpliquer à chaque appel.", "frustration", 2), NEG("Réponse incomplète, je reste sans solution.", "frustration", 2)],
  },
  suivi: {
    pos: [POS("J'ai reçu une notification à chaque étape, très rassurant.", "soulagement"), POS4("Le suivi de mon dossier était clair et à jour.")],
    neu: [NEU("Le suivi existe mais manque de précision."), NEU("J'aurais aimé un peu plus d'informations sur l'avancement.")],
    neg: [NEG("Aucune nouvelle après ma demande, je suis inquiet.", "inquietude", 2), NEG("Impossible de savoir où en est mon dossier.", "frustration", 2), NEG("Je n'ai jamais reçu de confirmation de ma demande.", "inquietude", 1), NEG("On ne me tient pas informé de l'avancement.", "frustration", 2)],
  },
  installation: {
    pos: [POS("Le technicien est arrivé à l'heure et l'installation s'est bien passée."), POS("Installation rapide et soignée, technicien sympathique."), POS4("Tout fonctionne parfaitement après l'installation.")],
    neu: [NEU("L'installation s'est faite, le créneau était un peu large."), NEU("Rendez-vous respecté, sans plus.")],
    neg: [NEG("Le créneau de rendez-vous était trop large, j'ai attendu toute la journée.", "frustration", 2), NEG("Le technicien n'est pas venu au rendez-vous prévu.", "colere", 1), NEG("L'installation a pris du retard sans explication.", "frustration", 2)],
  },
  application: {
    pos: [POS("L'application est claire et facile à utiliser."), POS4("Très pratique pour gérer mon compte au quotidien.")],
    neu: [NEU("L'application est pratique mais je ne trouve pas le suivi de mon dossier."), NEU("Application correcte, quelques fonctions manquent.")],
    neg: [NEG("L'application plante régulièrement à la connexion.", "frustration", 2), NEG("Impossible de trouver le suivi de dossier dans l'appli.", "frustration", 2), NEG("L'interface de l'espace client est confuse.", "confusion", 2), NEG("Un bug m'empêche d'accéder à mes factures.", "frustration", 1)],
  },
  reclamation: {
    pos: [POS4("Ma réclamation a été traitée rapidement et avec sérieux.", "soulagement")],
    neu: [NEU("Réclamation prise en compte, en attente de la suite.")],
    neg: [NEG("Ma réclamation est restée sans réponse pendant des semaines.", "colere", 1), NEG("J'ai dû répéter les mêmes informations à plusieurs personnes.", "frustration", 2), NEG("Toujours pas de remboursement malgré ma réclamation.", "colere", 1), NEG("Mon problème n'a jamais été vraiment résolu.", "frustration", 2)],
  },
};

const CANAUX = ["Avis en ligne", "Enquête", "E-mail", "Chat", "Téléphone"];
const SERVICES = ["Service client", "Facturation", "Technique", "Commercial"];
const THEMES: Exclude<ThemeKey, "autre">[] = ["delais", "facturation", "support", "suivi", "installation", "application", "reclamation"];
// poids de fréquence des thèmes (délais & facturation dominent)
const THEME_W: number[] = [22, 20, 14, 14, 10, 12, 8];

function mulberry32(a: number) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function pickTheme(r: number): Exclude<ThemeKey, "autre"> {
  const total = THEME_W.reduce((a, b) => a + b, 0);
  let x = r * total;
  for (let i = 0; i < THEMES.length; i++) { x -= THEME_W[i]; if (x <= 0) return THEMES[i]; }
  return THEMES[0];
}

const priorityOf = (theme: ThemeKey, score: number): Priority => {
  if (score >= 4) return "faible";
  if (score === 3) return "moyenne";
  const critical = theme === "delais" || theme === "facturation" || theme === "reclamation";
  return score <= 1 ? (critical ? "critique" : "haute") : critical ? "haute" : "moyenne";
};

export function generateFeedback(): Feedback[] {
  const rnd = mulberry32(20260601);
  const out: Feedback[] = [];
  const N = 150;
  for (let i = 0; i < N; i++) {
    const theme = pickTheme(rnd());
    // polarité ~ 45% pos / 30% neu / 25% neg
    const p = rnd();
    const bucket = p < 0.45 ? "pos" : p < 0.75 ? "neu" : "neg";
    const pool = TEMPLATES[theme][bucket];
    const tpl = pool[Math.floor(rnd() * pool.length)];
    const daysAgo = Math.floor(rnd() * 180);
    const d = new Date(); d.setDate(d.getDate() - daysAgo);
    const kw = THEME_META[theme].keywords.filter((k) => tpl.text.toLowerCase().includes(k)).slice(0, 3);
    out.push({
      id: `fb-${i + 1}`,
      date: d.toISOString(),
      canal: CANAUX[Math.floor(rnd() * CANAUX.length)],
      service: SERVICES[Math.floor(rnd() * SERVICES.length)],
      text: tpl.text,
      theme,
      sentiment: tpl.sent,
      intensity: bucket === "neg" ? (tpl.score <= 1 ? 5 : 4) : bucket === "neu" ? 2 : 3,
      priority: priorityOf(theme, tpl.score),
      status: "nouveau",
      score: tpl.score,
      action: THEME_META[theme].action,
      keywords: kw.length ? kw : THEME_META[theme].keywords.slice(0, 2),
    });
  }
  return out.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}
