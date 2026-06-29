import type { Analysis, Feedback, PlanItem } from "./types";
import { SEED_ANALYSES, SEED_FEEDBACK } from "../data/demo";

const A_KEY = "voicepulse.analyses.v1";
const F_KEY = "voicepulse.feedback.v1";
const P_KEY = "voicepulse.plan.v1";

/* Analyses */
export function loadAnalyses(): Analysis[] {
  try { const raw = localStorage.getItem(A_KEY); if (!raw) { localStorage.setItem(A_KEY, JSON.stringify(SEED_ANALYSES)); return SEED_ANALYSES; } return JSON.parse(raw); }
  catch { return SEED_ANALYSES; }
}
export function saveAnalyses(l: Analysis[]) { localStorage.setItem(A_KEY, JSON.stringify(l)); }
export function upsertAnalysis(a: Analysis): Analysis[] { const l = loadAnalyses(); const i = l.findIndex((x) => x.id === a.id); if (i >= 0) l[i] = a; else l.unshift(a); saveAnalyses(l); return l; }
export function deleteAnalysis(id: string): Analysis[] { const l = loadAnalyses().filter((x) => x.id !== id); saveAnalyses(l); return l; }
export function getAnalysis(id: string): Analysis | undefined { return loadAnalyses().find((x) => x.id === id); }

/* Feedback */
export function loadFeedback(): Feedback[] {
  try { const raw = localStorage.getItem(F_KEY); if (!raw) { localStorage.setItem(F_KEY, JSON.stringify(SEED_FEEDBACK)); return SEED_FEEDBACK; } return JSON.parse(raw); }
  catch { return SEED_FEEDBACK; }
}
export function saveFeedback(l: Feedback[]) { localStorage.setItem(F_KEY, JSON.stringify(l)); }
export function upsertFeedback(f: Feedback): Feedback[] { const l = loadFeedback(); const i = l.findIndex((x) => x.id === f.id); if (i >= 0) l[i] = f; else l.unshift(f); saveFeedback(l); return l; }
export function deleteFeedback(id: string): Feedback[] { const l = loadFeedback().filter((x) => x.id !== id); saveFeedback(l); return l; }

/* Plan d'action */
export function loadPlan(): PlanItem[] { try { return JSON.parse(localStorage.getItem(P_KEY) || "[]"); } catch { return []; } }
export function savePlan(l: PlanItem[]) { localStorage.setItem(P_KEY, JSON.stringify(l)); }
export function addPlanItem(p: PlanItem): PlanItem[] { const l = loadPlan(); if (!l.some((x) => x.title === p.title)) l.unshift(p); savePlan(l); return l; }
export function removePlanItem(id: string): PlanItem[] { const l = loadPlan().filter((x) => x.id !== id); savePlan(l); return l; }

/* Réglages globaux */
export function resetDemo() {
  saveAnalyses(SEED_ANALYSES); saveFeedback(SEED_FEEDBACK); savePlan([]);
}
export function exportJSON(): string { return JSON.stringify({ analyses: loadAnalyses(), feedback: loadFeedback(), plan: loadPlan() }, null, 2); }
export function importJSON(raw: string): { ok: boolean; error?: string } {
  try {
    const d = JSON.parse(raw);
    if (Array.isArray(d.feedback)) saveFeedback(d.feedback);
    if (Array.isArray(d.analyses)) saveAnalyses(d.analyses);
    if (Array.isArray(d.plan)) savePlan(d.plan);
    if (!d.feedback && !d.analyses) return { ok: false, error: "Format JSON non reconnu." };
    return { ok: true };
  } catch { return { ok: false, error: "Fichier JSON invalide." }; }
}
