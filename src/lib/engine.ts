import type {
  Alert, Analysis, AnalysisInput, Feedback, Priority, RadarPoint, Sentiment, ThemeKey, ThemeStat, TrendPoint,
} from "./types";
import { THEME_META } from "../data/feedback";
import { uid, clamp } from "./utils";

const POSITIVE_WORDS = ["merci", "rapide", "résolu", "resolu", "clair", "parfait", "satisfait", "à l'heure", "a l'heure", "très bien", "tres bien", "facile", "rassurant", "agréable", "agreable", "compétent", "competent"];
const NEG_HINTS: { rx: RegExp; sent: Sentiment }[] = [
  { rx: /ne comprends pas|confus|incompréhensible|incomprehensible|pas clair|reconnais pas/, sent: "confusion" },
  { rx: /attente|longtemps|plusieurs fois|interminable|trop long|retard|relance/, sent: "frustration" },
  { rx: /jamais|sans nouvelle|inquiet|pas informé|pas informe|impossible de savoir/, sent: "inquietude" },
  { rx: /scandaleux|inadmissible|toujours pas|honteux|en colère|en colere/, sent: "colere" },
];

export function classify(text: string): { theme: ThemeKey; sentiment: Sentiment; score: number; priority: Priority; action: string; keywords: string[] } {
  const t = (text || "").toLowerCase();
  // thème
  let theme: ThemeKey = "autre"; let best = 0;
  for (const k of Object.keys(THEME_META) as ThemeKey[]) {
    const m = THEME_META[k].keywords.filter((kw: string) => t.includes(kw));
    if (m.length > best) { best = m.length; theme = k; }
  }
  const keywords = theme !== "autre" ? THEME_META[theme].keywords.filter((kw) => t.includes(kw)).slice(0, 4) : [];
  // sentiment
  const posHits = POSITIVE_WORDS.filter((w) => t.includes(w)).length;
  let sentiment: Sentiment = "neutre"; let score = 3;
  const neg = NEG_HINTS.find((h) => h.rx.test(t));
  if (posHits >= 1 && !neg) { sentiment = "positif"; score = posHits >= 2 ? 5 : 4; }
  else if (neg) { sentiment = neg.sent; score = neg.sent === "colere" ? 1 : 2; }
  else { sentiment = "neutre"; score = 3; }
  const critical = theme === "delais" || theme === "facturation" || theme === "reclamation";
  const priority: Priority = score >= 4 ? "faible" : score === 3 ? "moyenne" : score <= 1 ? (critical ? "critique" : "haute") : critical ? "haute" : "moyenne";
  return { theme, sentiment, score, priority, action: THEME_META[theme].action, keywords };
}

const SENT_LABEL: Record<Sentiment, string> = { positif: "Positif", soulagement: "Soulagement", neutre: "Neutre", confusion: "Confusion", inquietude: "Inquiétude", frustration: "Frustration", colere: "Colère" };
const isNeg = (s: Sentiment) => ["confusion", "inquietude", "frustration", "colere"].includes(s);

const THEME_CAUSES: Partial<Record<ThemeKey, string[]>> = {
  delais: ["attente téléphonique", "transferts répétés", "absence de suivi", "réponse tardive"],
  facturation: ["explications insuffisantes", "hausses non expliquées", "détail peu lisible", "écarts de montant"],
  support: ["transferts entre conseillers", "information à répéter", "réponses incomplètes"],
  suivi: ["absence de notification", "statut non visible", "pas de confirmation"],
  installation: ["créneaux trop larges", "rendez-vous non tenu", "retard d'intervention"],
  application: ["bugs de connexion", "navigation confuse", "suivi introuvable"],
  reclamation: ["informations à répéter", "traitement lent", "dossier non unifié"],
};
const THEME_RECOS: Partial<Record<ThemeKey, string[]>> = {
  delais: ["mise en place d'un rappel", "notification de suivi", "meilleure orientation", "amélioration du libre-service"],
  facturation: ["explications simplifiées", "détail clair de la facture", "alerte en cas de hausse"],
  support: ["réduction des transferts", "contexte partagé entre conseillers", "scripts d'aide"],
  suivi: ["notifications automatiques", "statut en ligne", "confirmation immédiate"],
  installation: ["créneaux plus précis", "rappel de rendez-vous", "suivi du technicien"],
  application: ["correction des bugs", "navigation simplifiée", "accès direct au suivi"],
  reclamation: ["dossier client unifié", "traitement accéléré", "suivi proactif"],
};

function monthKey(d: Date) { return d.toLocaleDateString("fr-FR", { month: "short" }); }

export function analyze(all: Feedback[], input: Partial<AnalysisInput> & { scenario?: ThemeKey | "global" }): Analysis {
  const scenario = input.scenario ?? "global";
  const fb = all;
  const total = fb.length;
  const posCount = fb.filter((f) => f.score >= 4).length;
  const neuCount = fb.filter((f) => f.score === 3).length;
  const negCount = fb.filter((f) => f.score <= 2).length;
  const satisfaction = total ? clamp((fb.reduce((s, f) => s + f.score, 0) / total / 5) * 100) : 0;
  const negPct = total ? Math.round((negCount / total) * 100) : 0;

  // thèmes
  const byTheme = new Map<ThemeKey, Feedback[]>();
  fb.forEach((f) => { const a = byTheme.get(f.theme) ?? []; a.push(f); byTheme.set(f.theme, a); });
  const now = Date.now(); const DAY = 86400000;
  const themes: ThemeStat[] = [...byTheme.entries()].map(([theme, items]) => {
    const sentCount = new Map<Sentiment, number>();
    items.forEach((i) => sentCount.set(i.sentiment, (sentCount.get(i.sentiment) ?? 0) + 1));
    const dominant = [...sentCount.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const recent = items.filter((i) => now - +new Date(i.date) <= 30 * DAY).length;
    const prev = items.filter((i) => { const d = now - +new Date(i.date); return d > 30 * DAY && d <= 60 * DAY; }).length;
    const evolution = prev ? Math.round(((recent - prev) / prev) * 100) : recent > 0 ? 18 : 0;
    const negShare = items.filter((i) => i.score <= 2).length / items.length;
    const avgScore = items.reduce((s, i) => s + i.score, 0) / items.length;
    const priority: Priority = avgScore <= 2 ? "critique" : avgScore < 2.8 ? "haute" : avgScore < 3.5 ? "moyenne" : "faible";
    return {
      theme, label: THEME_META[theme].label, mentions: items.length, dominant, evolution, priority,
      action: THEME_META[theme].action,
      freq: clamp((items.length / Math.max(...[...byTheme.values()].map((v) => v.length))) * 100),
      impact: clamp(negShare * 70 + (items.length / total) * 120),
      causes: THEME_CAUSES[theme] ?? ["causes variées"],
      recos: THEME_RECOS[theme] ?? ["analyser au cas par cas"],
    };
  }).sort((a, b) => b.mentions - a.mentions);

  const irritants = [...themes].filter((t) => isNeg(t.dominant)).sort((a, b) => b.impact - a.impact);
  const criticalIrritants = themes.filter((t) => t.priority === "critique" || t.priority === "haute").length;
  const mainTheme = themes[0]?.label ?? "—";

  // tendance 6 mois
  const buckets: { key: string; date: Date }[] = [];
  for (let i = 5; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); buckets.push({ key: monthKey(d), date: d }); }
  const trend6m: TrendPoint[] = buckets.map((b) => {
    const items = fb.filter((f) => { const fd = new Date(f.date); return fd.getMonth() === b.date.getMonth() && fd.getFullYear() === b.date.getFullYear(); });
    return { period: b.key, positif: items.filter((i) => i.score >= 4).length, neutre: items.filter((i) => i.score === 3).length, negatif: items.filter((i) => i.score <= 2).length };
  });

  const ring = [
    { name: "Positif", value: Math.round((posCount / total) * 100) },
    { name: "Neutre", value: Math.round((neuCount / total) * 100) },
    { name: "Négatif", value: Math.round((negCount / total) * 100) },
  ];

  const negSent = new Map<Sentiment, number>();
  fb.filter((f) => isNeg(f.sentiment)).forEach((f) => negSent.set(f.sentiment, (negSent.get(f.sentiment) ?? 0) + 1));
  const domNeg = [...negSent.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "frustration";
  const dominantEmotion = `${SENT_LABEL[domNeg]} liée au thème « ${irritants[0]?.label ?? mainTheme} »`;

  const delaiEvo = themes.find((t) => t.theme === "delais")?.evolution ?? 18;
  const recentEvolution = `Les retours négatifs sur les délais ont progressé de ${Math.abs(delaiEvo)} % par rapport à la période précédente.`;

  const alerts: Alert[] = [
    { text: `Hausse de ${Math.abs(delaiEvo)} % des mentions liées à l'attente.`, level: "danger" },
    { text: "Les demandes liées aux factures sont majoritairement associées à de la confusion.", level: "warning" },
    { text: "Les avis positifs sur l'installation restent stables.", level: "info" },
  ];

  const radar: RadarPoint[] = [
    { axis: "Clarté", value: clamp(100 - (themes.find((t) => t.theme === "facturation")?.impact ?? 50)) },
    { axis: "Rapidité", value: clamp(100 - (themes.find((t) => t.theme === "delais")?.impact ?? 55)) },
    { axis: "Qualité de réponse", value: clamp(100 - (themes.find((t) => t.theme === "support")?.impact ?? 45)) },
    { axis: "Suivi", value: clamp(100 - (themes.find((t) => t.theme === "suivi")?.impact ?? 50)) },
    { axis: "Autonomie client", value: clamp(100 - (themes.find((t) => t.theme === "application")?.impact ?? 45)) },
    { axis: "Confiance", value: clamp(satisfaction - 4) },
  ];

  return {
    id: uid(),
    createdAt: new Date().toISOString(),
    title: input.name?.trim() || "Analyse de la voix du client",
    subtitle: "Les retours montrent des irritants liés à la compréhension des factures et au suivi des demandes.",
    scenario,
    service: input.service?.trim() || "Service client",
    period: input.period?.trim() || "6 derniers mois",
    satisfaction, total, posCount, neuCount, negCount, negPct, criticalIrritants, mainTheme,
    potential: satisfaction < 65 ? "élevé" : satisfaction < 78 ? "moyen" : "faible",
    radar, themes, trend6m, ring, dominantEmotion, recentEvolution, alerts,
    mainReco: "Réduire les demandes répétées en améliorant la clarté des informations de facturation et en envoyant des notifications de suivi automatiques après chaque contact client.",
    appreciated: ["Conseillers jugés disponibles", "Installations généralement satisfaisantes", "Résolution rapide lorsque le dossier est pris en charge"],
    degrade: ["Attente téléphonique", "Manque d'explications sur les factures", "Absence de nouvelles après une demande", "Répétition des informations"],
    quickWins: ["Ajouter un message de suivi automatique", "Clarifier les explications de facture", "Créer une FAQ ciblée", "Mettre en place un rappel client", "Simplifier l'accès au statut du dossier"],
    structurants: ["Unifier les canaux de contact", "Créer une vision client centralisée", "Repenser le parcours de facturation", "Améliorer la continuité entre chatbot et conseiller", "Déployer un tableau de bord de satisfaction réel"],
    surveiller: ["Évolution des retours sur l'application mobile", "Qualité du support après mise en place", "Adoption des nouveaux outils d'information"],
    roadmap: [
      { range: "0 à 30 jours", goal: "Comprendre et outiller", actions: ["Analyser les principaux motifs d'insatisfaction", "Mettre en place un suivi automatisé", "Enrichir la FAQ", "Définir les KPI"], livrable: "Suivi automatisé + FAQ enrichie", responsable: "Responsable CX", indicateur: "KPIs de satisfaction définis", priority: "haute" },
      { range: "31 à 60 jours", goal: "Tester et mesurer", actions: ["Tester un nouveau parcours", "Former les conseillers", "Mettre en place les alertes", "Mesurer les premiers résultats"], livrable: "Parcours pilote + alertes actives", responsable: "Product Owner CX", indicateur: "Première hausse de satisfaction", priority: "haute" },
      { range: "61 à 90 jours", goal: "Généraliser et suivre", actions: ["Généraliser les améliorations", "Suivre l'évolution de la satisfaction", "Ajuster les priorités", "Comparer avant/après"], livrable: "Dispositif généralisé", responsable: "Responsable Relation Client", indicateur: "Satisfaction en hausse durable", priority: "moyenne" },
    ],
    indicators: ["Satisfaction (CSAT)", "Taux de retours négatifs", "Délai moyen de réponse", "Taux de contacts répétés", "Taux de résolution au premier contact", "Volume d'alertes", "Adoption du libre-service"],
    reportContext: "L'analyse porte sur des retours clients simulés (avis, enquêtes, e-mails, chat) afin d'identifier les irritants prioritaires et l'évolution de la satisfaction.",
    hypothesisNote: `Analyse locale de ${total} retours simulés (classification par mots-clés). Les données ne sont pas de vrais avis clients.`,
    feedbackIds: fb.map((f) => f.id),
  };
}

export function makeSeed(over: Partial<Analysis> & { id: string }, all: Feedback[]): Analysis {
  const base = analyze(all, { scenario: over.scenario });
  return { ...base, ...over };
}
