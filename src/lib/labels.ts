import type { Priority, Sentiment } from "./types";

export const SENT_LABEL: Record<Sentiment, string> = {
  positif: "Positif", soulagement: "Soulagement", neutre: "Neutre",
  confusion: "Confusion", inquietude: "Inquiétude", frustration: "Frustration", colere: "Colère",
};
export const sentTone = (s: Sentiment): "success" | "cyan" | "warning" | "danger" =>
  s === "positif" || s === "soulagement" ? "success" : s === "neutre" ? "cyan" : s === "confusion" || s === "inquietude" ? "warning" : "danger";

export const priorityTone = (p: Priority): "success" | "warning" | "danger" =>
  p === "faible" ? "success" : p === "moyenne" ? "warning" : "danger";

export const scoreColor = (s: number) => (s >= 4 ? "text-success" : s === 3 ? "text-cyan" : s <= 1 ? "text-danger" : "text-warning");
export const CANAUX = ["Avis en ligne", "Enquête", "E-mail", "Chat", "Téléphone"];
