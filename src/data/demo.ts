import type { Analysis, Feedback } from "../lib/types";
import { generateFeedback } from "./feedback";
import { analyze, makeSeed } from "../lib/engine";

export const SEED_FEEDBACK: Feedback[] = generateFeedback();
const BASE = analyze(SEED_FEEDBACK, {});

export const KPIS = [
  { key: "fb", label: "Retours analysés", value: "2 847", icon: "MessagesSquare" },
  { key: "sat", label: "Satisfaction estimée", value: "74 %", icon: "Smile" },
  { key: "irr", label: "Irritants critiques", value: "12", icon: "AlertTriangle" },
  { key: "act", label: "Actions prioritaires", value: "18", icon: "ListChecks" },
];

export const SIGNAL = {
  title: "Hausse des retours négatifs sur les délais de réponse",
  text: "Les mentions liées à l'attente et au suivi de dossier ont augmenté de 18 % sur les 30 derniers jours dans les données simulées.",
  target: "vp-demo-delais",
};

export const OVERVIEW_TREND = BASE.trend6m;

export const TOP_THEMES = ["Délais de réponse", "Compréhension de facture", "Qualité du support", "Suivi de demande", "Installation", "Application mobile"];

export const RECO_ACTIONS = [
  "Simplifier les explications de facturation",
  "Réduire les transferts entre conseillers",
  "Améliorer le suivi de dossier",
  "Mettre en place des alertes sur les délais",
  "Créer une FAQ plus contextuelle",
];

export const EXAMPLE_DESCRIPTION =
  "Nous souhaitons analyser les retours clients concernant les demandes liées aux factures et aux délais de réponse du service client afin d'identifier les irritants prioritaires.";

export const SEED_ANALYSES: Analysis[] = [
  makeSeed({ id: "vp-demo-facturation", scenario: "facturation", title: "Facturation et compréhension des tarifs", subtitle: "Les retours montrent une insatisfaction liée à la compréhension des factures et aux hausses de tarif.", satisfaction: 65, mainTheme: "Compréhension de facture", createdAt: daysAgo(1) }, SEED_FEEDBACK),
  makeSeed({ id: "vp-demo-delais", scenario: "delais", title: "Délais de réponse du service client", subtitle: "Les retours montrent une insatisfaction croissante liée à l'attente et aux relances.", satisfaction: 61, mainTheme: "Délais de réponse", createdAt: daysAgo(2) }, SEED_FEEDBACK),
  makeSeed({ id: "vp-demo-installation", scenario: "installation", title: "Installation d'équipement", subtitle: "Un parcours globalement satisfaisant ; la prise de rendez-vous reste à améliorer.", satisfaction: 84, mainTheme: "Installation", createdAt: daysAgo(4) }, SEED_FEEDBACK),
  makeSeed({ id: "vp-demo-application", scenario: "application", title: "Application mobile", subtitle: "Une application appréciée mais où le suivi de dossier est difficile à trouver.", satisfaction: 72, mainTheme: "Application mobile", createdAt: daysAgo(6) }, SEED_FEEDBACK),
  makeSeed({ id: "vp-demo-reclamation", scenario: "reclamation", title: "Réclamations clients", subtitle: "Les retours pointent la répétition des informations et la lenteur de traitement.", satisfaction: 58, mainTheme: "Réclamation", createdAt: daysAgo(9) }, SEED_FEEDBACK),
];

export const DEMO_CASES = [
  { id: "vp-demo-facturation", title: "Facturation et compréhension des tarifs", icon: "ReceiptText", sat: 65, irritant: "confusion de facture", action: "simplifier les explications" },
  { id: "vp-demo-delais", title: "Délais de réponse du service client", icon: "Clock", sat: 61, irritant: "attente et relances", action: "suivi automatique" },
  { id: "vp-demo-installation", title: "Installation d'équipement", icon: "Wrench", sat: 84, irritant: "prise de rendez-vous", action: "notifications de rendez-vous" },
  { id: "vp-demo-application", title: "Application mobile", icon: "Smartphone", sat: 72, irritant: "difficulté à trouver le suivi de dossier", action: "améliorer la navigation" },
  { id: "vp-demo-reclamation", title: "Réclamations clients", icon: "MessageSquareWarning", sat: 58, irritant: "répétition des informations", action: "unifier le dossier client" },
];

function daysAgo(n: number): string { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString(); }

// Insights
export const INSIGHT_OF_WEEK =
  "Les retours négatifs liés aux délais proviennent principalement des parcours où le client doit contacter plusieurs canaux avant d'obtenir une réponse.";
export const AVG_SAT = BASE.satisfaction;

export const INSI_SOURCES = [
  { label: "Attente", value: 24 }, { label: "Facturation", value: 21 }, { label: "Manque de suivi", value: 18 },
  { label: "Répétition d'informations", value: 13 }, { label: "Difficulté d'utilisation", value: 10 },
  { label: "Réponse incomplète", value: 8 }, { label: "Problème d'installation", value: 6 },
];
export const NEG_BY_CHANNEL = [
  { label: "Téléphone", value: 34 }, { label: "E-mail", value: 26 }, { label: "Chat", value: 18 }, { label: "Avis en ligne", value: 14 }, { label: "Enquête", value: 8 },
];
export const BEST_ACTIONS = [
  { label: "Notifications de suivi", value: 88 }, { label: "Clarté de facturation", value: 81 }, { label: "Rappel client", value: 74 }, { label: "FAQ contextuelle", value: 66 }, { label: "Réduction des transferts", value: 63 },
];
export const VOLUME_BY_PERIOD = BASE.trend6m.map((t) => ({ name: t.period, value: t.positif + t.neutre + t.negatif }));
export const TOP_IRRITANTS = BASE.themes.filter((t) => t.priority === "critique" || t.priority === "haute").slice(0, 5).map((t) => ({ label: t.label, value: t.mentions }));
export const TOP_THEMES_STAT = BASE.themes.slice(0, 5).map((t) => ({ label: t.label, value: t.mentions }));
