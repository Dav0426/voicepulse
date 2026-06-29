export type ThemeKey = "delais" | "facturation" | "support" | "suivi" | "installation" | "application" | "reclamation" | "autre";
export type Sentiment = "positif" | "soulagement" | "neutre" | "confusion" | "inquietude" | "frustration" | "colere";
export type Priority = "faible" | "moyenne" | "haute" | "critique";
export type FbStatus = "nouveau" | "à traiter" | "résolu";

export interface Feedback {
  id: string;
  date: string; // ISO
  canal: string;
  service: string;
  text: string;
  theme: ThemeKey;
  sentiment: Sentiment;
  intensity: number; // 1-5
  priority: Priority;
  status: FbStatus;
  score: number; // 1-5
  action: string;
  keywords: string[];
  tags?: string[];
}

export interface ThemeStat {
  theme: ThemeKey;
  label: string;
  mentions: number;
  dominant: Sentiment;
  evolution: number; // %
  priority: Priority;
  action: string;
  freq: number; // 0-100 (matrice)
  impact: number; // 0-100 (matrice)
  causes: string[];
  recos: string[];
}

export interface TrendPoint { period: string; positif: number; neutre: number; negatif: number; }
export interface Alert { text: string; level: "info" | "warning" | "danger"; }
export interface RadarPoint { axis: string; value: number; }

export interface PlanItem {
  id: string;
  title: string;
  category: "Quick win" | "Projet structurant" | "À surveiller";
  impact: "faible" | "moyen" | "élevé";
  effort: "faible" | "moyen" | "élevé";
  urgence: "faible" | "moyenne" | "haute";
  owner: string;
  kpi: string;
  dueDate: string;
  status: "À faire" | "En cours" | "Fait";
}

export interface RoadmapPhase {
  range: string; goal: string; actions: string[]; livrable: string; responsable: string; indicateur: string; priority: "haute" | "moyenne" | "normale";
}

export interface AnalysisInput {
  source: string;
  name: string;
  service: string;
  period: string;
  canal: string;
  count: number;
  objective: string;
  description: string;
  scenario: ThemeKey | "global";
  categories: ThemeKey[];
  emotions: Sentiment[];
  alertSensitivity: number;
  minForAlert: number;
}

export interface Analysis {
  id: string;
  createdAt: string;
  title: string;
  subtitle: string;
  scenario: ThemeKey | "global";
  service: string;
  period: string;
  satisfaction: number;
  total: number;
  posCount: number;
  neuCount: number;
  negCount: number;
  negPct: number;
  criticalIrritants: number;
  mainTheme: string;
  potential: "faible" | "moyen" | "élevé";
  radar: RadarPoint[];
  themes: ThemeStat[];
  trend6m: TrendPoint[];
  ring: { name: string; value: number }[];
  dominantEmotion: string;
  recentEvolution: string;
  alerts: Alert[];
  mainReco: string;
  appreciated: string[];
  degrade: string[];
  quickWins: string[];
  structurants: string[];
  surveiller: string[];
  roadmap: RoadmapPhase[];
  indicators: string[];
  reportContext: string;
  hypothesisNote: string;
  feedbackIds: string[];
}
