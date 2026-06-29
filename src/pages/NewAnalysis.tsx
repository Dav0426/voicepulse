import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Wand2, Check, Sparkles, FileText, Brain, Heart, AlertTriangle, ListChecks } from "lucide-react";
import { Card, Button, Badge, Input, Textarea, Select, Field, Progress, DemoNote } from "../components/ui";
import { Icon } from "../components/Icon";
import { EXAMPLE_DESCRIPTION } from "../data/demo";
import { THEME_META } from "../data/feedback";
import { analyze } from "../lib/engine";
import { loadFeedback, upsertAnalysis } from "../lib/storage";
import { SENT_LABEL } from "../lib/labels";
import { cn } from "../lib/utils";
import type { Sentiment, ThemeKey } from "../lib/types";

const SOURCES = [
  { key: "avis", label: "Avis clients", icon: "Star", desc: "Avis publics et notes", vol: "1 200 retours", rich: "Richesse moyenne" },
  { key: "enquete", label: "Réponses d'enquête", icon: "ClipboardList", desc: "Enquête de satisfaction", vol: "640 réponses", rich: "Richesse élevée" },
  { key: "email", label: "E-mails service client", icon: "Mail", desc: "Messages entrants", vol: "880 e-mails", rich: "Richesse élevée" },
  { key: "chat", label: "Conversations de chat", icon: "MessageCircle", desc: "Échanges simulés", vol: "520 conversations", rich: "Richesse moyenne" },
];
const OBJECTIVES = ["Comprendre la satisfaction", "Identifier les irritants", "Améliorer un parcours client", "Réduire les contacts répétés", "Détecter les alertes", "Prioriser les actions"];
const CATS: ThemeKey[] = ["delais", "facturation", "support", "suivi", "installation", "application", "reclamation", "autre"];
const EMOTIONS: Sentiment[] = ["positif", "soulagement", "confusion", "frustration", "colere", "inquietude", "neutre"];
const GEN_STEPS = [
  { label: "Lecture des retours simulés", icon: FileText },
  { label: "Détection des thèmes", icon: Sparkles },
  { label: "Analyse du sentiment", icon: Heart },
  { label: "Identification des irritants", icon: AlertTriangle },
  { label: "Construction des recommandations", icon: Brain },
];

export default function NewAnalysis() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [genStep, setGenStep] = useState(-1);
  const [source, setSource] = useState("email");
  const [name, setName] = useState("");
  const [service, setService] = useState("Service client");
  const [period, setPeriod] = useState("6 derniers mois");
  const [canal, setCanal] = useState("E-mail");
  const [count, setCount] = useState(412);
  const [objective, setObjective] = useState(OBJECTIVES[1]);
  const [description, setDescription] = useState("");
  const [cats, setCats] = useState<Set<ThemeKey>>(new Set(["delais", "facturation", "support", "suivi"]));
  const [emotions, setEmotions] = useState<Set<Sentiment>>(new Set(["frustration", "confusion", "positif", "neutre"]));
  const [alertSensitivity, setAlertSensitivity] = useState(60);
  const [minForAlert, setMinForAlert] = useState(10);
  const [priority, setPriority] = useState("satisfaction");

  const toggleCat = (c: ThemeKey) => setCats((s) => { const n = new Set(s); n.has(c) ? n.delete(c) : n.add(c); return n; });
  const toggleEmo = (e: Sentiment) => setEmotions((s) => { const n = new Set(s); n.has(e) ? n.delete(e) : n.add(e); return n; });
  const loadExample = () => { setName("Facturation et délais de réponse"); setService("Service client"); setDescription(EXAMPLE_DESCRIPTION); };

  function generate() {
    setGenStep(0);
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      if (i >= GEN_STEPS.length) {
        clearInterval(timer);
        const a = analyze(loadFeedback(), { name, service, period, scenario: "global", objective, description });
        upsertAnalysis(a);
        setTimeout(() => nav(`/analyse/${a.id}`), 450);
      } else setGenStep(i);
    }, 640);
  }

  if (genStep >= 0) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Card className="w-full max-w-md p-8">
          <div className="mb-6 flex items-center gap-2 text-accent"><Sparkles className="h-5 w-5" /><h2 className="text-lg font-bold text-ink">Génération de l'analyse…</h2></div>
          <div className="space-y-3">
            {GEN_STEPS.map((g, i) => {
              const state = i < genStep ? "done" : i === genStep ? "active" : "todo";
              return (
                <motion.div key={g.label} animate={{ opacity: state === "todo" ? 0.4 : 1 }} className="flex items-center gap-3">
                  <span className={cn("grid h-9 w-9 place-items-center rounded-xl", state === "done" ? "bg-success/20 text-success" : state === "active" ? "bg-accent/20 text-accent" : "bg-surface2 text-muted")}>{state === "done" ? <Check className="h-4 w-4" /> : <g.icon className={cn("h-4 w-4", state === "active" && "animate-pulse")} />}</span>
                  <span className={cn("text-sm", state === "todo" ? "text-muted" : "text-ink")}>{g.label}</span>
                </motion.div>
              );
            })}
          </div>
          <Progress value={(genStep / GEN_STEPS.length) * 100} className="mt-6" />
        </Card>
      </div>
    );
  }

  const LABELS = ["Source des retours", "Périmètre", "Catégories & émotions", "Paramètres"];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6"><h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">Nouvelle analyse</h1><p className="mt-1 text-sm text-muted">Choisissez une source, définissez le périmètre et générez l'analyse de la voix du client.</p></div>

      <div className="mb-6 flex items-center gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors", s <= step ? "bg-accent text-[#1a0a2e]" : "bg-surface2 text-muted")}>{s}</span>
            <span className={cn("hidden text-xs lg:block", s === step ? "font-semibold text-ink" : "text-muted")}>{LABELS[s - 1]}</span>
            {s < 4 && <span className={cn("h-px flex-1", s < step ? "bg-accent" : "bg-line")} />}
          </div>
        ))}
      </div>

      <Card className="p-6">
        {step === 1 && (
          <div>
            <h2 className="mb-1 font-bold text-ink">Choisir la source de retours</h2>
            <p className="mb-4 text-sm text-muted">Toutes les sources utilisent le même jeu de données simulé.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {SOURCES.map((s) => {
                const active = source === s.key;
                return (
                  <button key={s.key} onClick={() => setSource(s.key)} className={cn("rounded-2xl border p-4 text-left transition-all focus-ring", active ? "border-accent bg-accent/10 shadow-glow" : "border-line bg-surface hover:border-accent/40")}>
                    <div className="mb-2 flex items-center justify-between"><span className={cn("grid h-10 w-10 place-items-center rounded-xl", active ? "bg-accent/20 text-accent" : "bg-surface2 text-muted")}><Icon name={s.icon} className="h-5 w-5" /></span>{active && <Check className="h-5 w-5 text-accent" />}</div>
                    <h3 className="font-semibold text-ink">{s.label}</h3>
                    <p className="mt-1 text-xs text-muted">{s.desc}</p>
                    <div className="mt-3 flex flex-wrap gap-2"><Badge>{s.vol}</Badge><Badge tone="cyan">{s.rich}</Badge></div>
                  </button>
                );
              })}
            </div>
            <Button variant="secondary" className="mt-4" onClick={() => { setStep(2); loadExample(); }}><Wand2 className="h-4 w-4" /> Charger un jeu de données de démonstration</Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between"><h2 className="font-bold text-ink">Définir le périmètre</h2><Button variant="secondary" size="sm" onClick={loadExample}><Wand2 className="h-4 w-4" /> Charger un exemple</Button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nom de l'analyse"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Facturation et délais" /></Field>
              <Field label="Service concerné"><Input value={service} onChange={(e) => setService(e.target.value)} /></Field>
              <Field label="Période analysée"><Input value={period} onChange={(e) => setPeriod(e.target.value)} /></Field>
              <Field label="Canal principal"><Select value={canal} onChange={(e) => setCanal(e.target.value)}><option>E-mail</option><option>Téléphone</option><option>Chat</option><option>Avis en ligne</option><option>Enquête</option></Select></Field>
              <Field label="Nombre de retours"><Input type="number" value={count} onChange={(e) => setCount(+e.target.value)} /></Field>
              <Field label="Objectif de l'analyse"><Select value={objective} onChange={(e) => setObjective(e.target.value)}>{OBJECTIVES.map((o) => <option key={o}>{o}</option>)}</Select></Field>
            </div>
            <Field label="Description libre"><Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez l'objectif de l'analyse…" /></Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div><h2 className="mb-2 font-bold text-ink">Catégories à détecter</h2>
              <div className="flex flex-wrap gap-2">{CATS.map((c) => { const on = cats.has(c); return <button key={c} onClick={() => toggleCat(c)} className={cn("rounded-full border px-3 py-1.5 text-sm transition-all focus-ring", on ? "border-accent bg-accent/15 text-ink font-medium" : "border-line text-muted hover:text-ink")}>{THEME_META[c].label}</button>; })}</div>
            </div>
            <div><h2 className="mb-2 font-bold text-ink">Émotions à analyser</h2>
              <div className="flex flex-wrap gap-2">{EMOTIONS.map((e) => { const on = emotions.has(e); return <button key={e} onClick={() => toggleEmo(e)} className={cn("rounded-full border px-3 py-1.5 text-sm transition-all focus-ring", on ? "border-accent bg-accent/15 text-ink font-medium" : "border-line text-muted hover:text-ink")}>{SENT_LABEL[e]}</button>; })}</div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="font-bold text-ink">Paramètres d'analyse</h2>
            <div className="space-y-5">
              <Slider label="Sensibilité des alertes" value={alertSensitivity} min={0} max={100} unit=" %" onChange={setAlertSensitivity} />
              <Slider label="Minimum de retours pour une alerte" value={minForAlert} min={3} max={50} unit="" onChange={setMinForAlert} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Période de comparaison"><Select defaultValue="30j"><option value="30j">30 jours</option><option value="90j">3 mois</option><option value="180j">6 mois</option></Select></Field>
              <Field label="Priorité"><Select value={priority} onChange={(e) => setPriority(e.target.value)}><option value="satisfaction">Satisfaction</option><option value="rapidite">Rapidité</option><option value="qualite">Qualité</option><option value="fidelisation">Fidélisation</option></Select></Field>
            </div>
            <DemoNote />
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
          <Button variant="ghost" onClick={() => (step > 1 ? setStep(step - 1) : nav("/"))}><ArrowLeft className="h-4 w-4" /> {step > 1 ? "Précédent" : "Annuler"}</Button>
          {step < 4 ? <Button variant="primary" onClick={() => setStep(step + 1)}>Continuer <ArrowRight className="h-4 w-4" /></Button> : <Button variant="primary" onClick={generate}><ListChecks className="h-4 w-4" /> Générer l'analyse VoicePulse</Button>}
        </div>
      </Card>
    </div>
  );
}

function Slider({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between"><span className="text-sm font-medium text-ink">{label}</span><span className="rounded-md bg-surface2 px-2 py-0.5 text-xs font-semibold text-accent">{value}{unit}</span></div>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="h-2 w-full cursor-pointer appearance-none rounded-full focus-ring"
        style={{ background: `linear-gradient(to right, hsl(var(--accent)) ${((value - min) / (max - min)) * 100}%, hsl(var(--surface2)) ${((value - min) / (max - min)) * 100}%)` }} />
    </div>
  );
}
