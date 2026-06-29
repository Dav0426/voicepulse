import { ShieldCheck, Minimize2, EyeOff, UserCheck, Eye, Scale, RefreshCw, XCircle } from "lucide-react";
import { Card, PageHeader } from "../components/ui";

const PRINCIPLES = [
  { icon: Minimize2, title: "Données minimisées", text: "Utiliser uniquement les informations nécessaires à l'analyse." },
  { icon: EyeOff, title: "Anonymisation", text: "Retirer les informations personnelles avant toute analyse réelle." },
  { icon: UserCheck, title: "Validation humaine", text: "Les résultats automatiques doivent être vérifiés par les équipes concernées." },
  { icon: Eye, title: "Transparence", text: "Expliquer comment les thèmes et sentiments sont détectés." },
  { icon: Scale, title: "Non-discrimination", text: "Ne pas utiliser l'analyse de sentiment pour évaluer ou sanctionner des personnes." },
  { icon: RefreshCw, title: "Amélioration continue", text: "Vérifier que les recommandations créent réellement une meilleure expérience client." },
];
const LIMITS = [
  "ne remplace pas une enquête client réelle ;",
  "ne prend pas de décision automatique ;",
  "ne traite pas de données personnelles réelles ;",
  "ne garantit pas l'exactitude parfaite d'une analyse de sentiment ;",
  "ne remplace pas l'écoute directe des clients.",
];

export default function ResponsibleAI() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Écouter les retours avec discernement, transparence et respect" subtitle="Les principes qui encadrent l'analyse de la voix du client." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PRINCIPLES.map((p) => (
          <Card key={p.title} className="p-5"><div className="mb-2 flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent"><p.icon className="h-5 w-5" /></span><h3 className="font-bold text-ink">{p.title}</h3></div><p className="text-sm leading-relaxed text-muted">{p.text}</p></Card>
        ))}
      </div>
      <Card className="mt-5 p-6"><div className="mb-3 flex items-center gap-2 text-ink"><ShieldCheck className="h-5 w-5 text-success" /><h3 className="font-bold">Ce que VoicePulse ne fait pas</h3></div><ul className="space-y-2">{LIMITS.map((l) => <li key={l} className="flex items-start gap-2 text-sm text-muted"><XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />{l}</li>)}</ul></Card>
    </div>
  );
}
