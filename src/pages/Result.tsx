import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Save, Copy, Download, Plus, Smile, MessagesSquare, Frown, AlertTriangle, Tag, TrendingUp,
  Lightbulb, Printer, CheckCircle2, ThumbsUp, ThumbsDown, Heart, Bell, ListPlus, Zap, Building2, Eye,
} from "lucide-react";
import { Card, Button, Badge, Tabs, TabsList, TabTrigger, TabPanel, DemoNote, Select } from "../components/ui";
import { Gauge, RadarBlock, Donut, SentimentTrend } from "../components/Charts";
import { ThemesPanel } from "../components/ThemesPanel";
import { FeedbackList } from "../components/FeedbackList";
import { Roadmap } from "../components/Roadmap";
import { getAnalysis, upsertAnalysis, loadFeedback, upsertFeedback, addPlanItem, loadPlan } from "../lib/storage";
import { uid, formatDate } from "../lib/utils";
import type { Analysis, Feedback, PlanItem } from "../lib/types";

export default function Result() {
  const { id } = useParams();
  const nav = useNavigate();
  const [e] = useState<Analysis | undefined>(() => (id ? getAnalysis(id) : undefined));
  const [tab, setTab] = useState("synthese");
  const [period, setPeriod] = useState("180");
  const [feedback, setFeedback] = useState<Feedback[]>(() => loadFeedback());
  const [plan, setPlan] = useState<PlanItem[]>(() => loadPlan());
  const [toast, setToast] = useState("");

  const subset = useMemo(() => (e ? feedback.filter((f) => e.feedbackIds.includes(f.id)) : []), [feedback, e]);

  const periodView = useMemo(() => {
    if (!e) return { trend: [], ring: [] as { name: string; value: number }[] };
    const days = +period;
    const items = subset.filter((f) => Date.now() - +new Date(f.date) <= days * 86400000);
    const total = items.length || 1;
    const ring = [
      { name: "Positif", value: Math.round((items.filter((i) => i.score >= 4).length / total) * 100) },
      { name: "Neutre", value: Math.round((items.filter((i) => i.score === 3).length / total) * 100) },
      { name: "Négatif", value: Math.round((items.filter((i) => i.score <= 2).length / total) * 100) },
    ];
    const months = Math.min(12, Math.max(2, Math.round(days / 30)));
    const buckets: Analysis["trend6m"] = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const b = items.filter((f) => { const fd = new Date(f.date); return fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear(); });
      buckets.push({ period: d.toLocaleDateString("fr-FR", { month: "short" }), positif: b.filter((x) => x.score >= 4).length, neutre: b.filter((x) => x.score === 3).length, negatif: b.filter((x) => x.score <= 2).length });
    }
    return { trend: buckets, ring };
  }, [subset, period, e]);

  if (!e) return <Card className="grid place-items-center p-16 text-center"><p className="text-muted">Analyse introuvable.</p><Button variant="primary" className="mt-4" onClick={() => nav("/nouvelle")}>Lancer une analyse</Button></Card>;

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2000); };
  const save = () => { upsertAnalysis(e); flash("Analyse enregistrée ✓"); };
  const duplicate = () => { const copy: Analysis = { ...e, id: uid(), title: `${e.title} (copie)`, createdAt: new Date().toISOString() }; upsertAnalysis(copy); nav(`/analyse/${copy.id}`); };
  const updateFb = (f: Feedback) => setFeedback(upsertFeedback(f));
  const addPlan = (title: string, category: PlanItem["category"], impact: PlanItem["impact"], effort: PlanItem["effort"]) => {
    const item: PlanItem = { id: uid(), title, category, impact, effort, urgence: category === "Quick win" ? "haute" : "moyenne", owner: "Responsable CX", kpi: "Satisfaction (CSAT)", dueDate: "30–60 j", status: "À faire" };
    setPlan(addPlanItem(item)); flash("Ajouté au plan d'action ✓");
  };
  const fbAddPlan = (f: Feedback) => addPlan(`Traiter : ${f.text.slice(0, 40)}…`, "Quick win", "moyen", "faible");

  const synth = [
    { label: "Satisfaction estimée", value: `${e.satisfaction} %`, icon: Smile, tone: e.satisfaction < 65 ? "danger" : e.satisfaction < 78 ? "warning" : "success" },
    { label: "Retours analysés", value: `${e.total}`, icon: MessagesSquare, tone: "accent" },
    { label: "Sentiment négatif", value: `${e.negPct} %`, icon: Frown, tone: "danger" },
    { label: "Irritants critiques", value: `${e.criticalIrritants}`, icon: AlertTriangle, tone: "warning" },
    { label: "Thème principal", value: e.mainTheme, icon: Tag, tone: "accent" },
    { label: "Potentiel d'amélioration", value: e.potential, icon: TrendingUp, tone: "cyan" },
  ] as const;

  const quick = e.quickWins.map((t) => ({ t, cat: "Quick win" as const, impact: "élevé" as const, effort: "faible" as const, x: 78, y: 30 }));
  const struct = e.structurants.map((t) => ({ t, cat: "Projet structurant" as const, impact: "élevé" as const, effort: "élevé" as const, x: 75, y: 75 }));
  const watch = e.surveiller.map((t) => ({ t, cat: "À surveiller" as const, impact: "moyen" as const, effort: "faible" as const, x: 35, y: 38 }));

  return (
    <div className="space-y-6">
      {toast && <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl border border-success/40 bg-success/15 px-4 py-2.5 text-sm font-medium text-success shadow-card animate-in">{toast}</div>}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-accent">Analyse terminée</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink md:text-3xl">{e.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">{e.subtitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="danger">Attention prioritaire</Badge>
            <Badge tone="warning">Satisfaction fragile</Badge>
            <Badge tone="accent">Action rapide recommandée</Badge>
            <Badge>{e.service}</Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => setTab("rapport")}><Download className="h-4 w-4" /> Exporter le rapport</Button>
          <Button variant="secondary" size="sm" onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button>
          <Button variant="secondary" size="sm" onClick={duplicate}><Copy className="h-4 w-4" /> Dupliquer</Button>
          <Button variant="outline" size="sm" onClick={() => nav("/nouvelle")}><Plus className="h-4 w-4" /> Nouvelle</Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabTrigger value="synthese">Synthèse</TabTrigger>
          <TabTrigger value="sentiment">Sentiment et tendances</TabTrigger>
          <TabTrigger value="themes">Thèmes et irritants</TabTrigger>
          <TabTrigger value="retours">Retours clients</TabTrigger>
          <TabTrigger value="plan">Plan d'action</TabTrigger>
          <TabTrigger value="rapport">Rapport</TabTrigger>
        </TabsList>

        <div className="mt-5">
          {/* SYNTHÈSE */}
          <TabPanel value="synthese">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {synth.map((c) => (
                <Card key={c.label} className="p-5"><div className="flex items-center justify-between"><span className="text-sm text-muted">{c.label}</span><c.icon className={`h-4 w-4 text-${c.tone}`} /></div><div className="mt-2 text-2xl font-extrabold capitalize text-ink">{c.value}</div></Card>
              ))}
            </div>
            <Card className="mt-4 border-accent/30 bg-accent/5 p-5"><div className="mb-1 flex items-center gap-2 text-accent"><Lightbulb className="h-5 w-5" /><h3 className="font-bold text-ink">Recommandation principale</h3></div><p className="text-sm leading-relaxed text-muted">{e.mainReco}</p></Card>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <Card className="p-5"><h3 className="mb-1 font-bold text-ink">Niveau global de satisfaction</h3><p className="mb-2 text-xs text-muted">{e.hypothesisNote}</p><Gauge value={e.satisfaction} /></Card>
              <Card className="p-5"><h3 className="mb-3 font-bold text-ink">Profil de l'expérience client</h3><RadarBlock data={e.radar} /></Card>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <Card className="border-success/20 p-5"><div className="mb-2 flex items-center gap-2 text-success"><ThumbsUp className="h-5 w-5" /><h3 className="font-bold text-ink">Ce que les clients apprécient</h3></div><ul className="space-y-1.5">{e.appreciated.map((w) => <li key={w} className="flex gap-2 text-sm text-muted"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />{w}</li>)}</ul></Card>
              <Card className="border-danger/20 p-5"><div className="mb-2 flex items-center gap-2 text-danger"><ThumbsDown className="h-5 w-5" /><h3 className="font-bold text-ink">Ce qui dégrade l'expérience</h3></div><ul className="space-y-1.5">{e.degrade.map((w) => <li key={w} className="flex gap-2 text-sm text-muted"><span className="mt-0.5 text-danger">!</span>{w}</li>)}</ul></Card>
            </div>
            <DemoNote className="mt-4 text-center" />
          </TabPanel>

          {/* SENTIMENT */}
          <TabPanel value="sentiment">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-ink">Tendance du sentiment</h3>
              <Select value={period} onChange={(ev) => setPeriod(ev.target.value)} className="h-9 w-auto"><option value="7">7 jours</option><option value="30">30 jours</option><option value="90">3 mois</option><option value="180">6 mois</option><option value="365">12 mois</option></Select>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <Card className="p-5 lg:col-span-2"><h3 className="mb-3 font-bold text-ink">Évolution (positifs / neutres / négatifs)</h3><SentimentTrend data={periodView.trend} /></Card>
              <Card className="p-5"><h3 className="mb-2 font-bold text-ink">Répartition du sentiment</h3><Donut data={periodView.ring} /></Card>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <Card className="p-5"><div className="mb-1 flex items-center gap-2 text-accent"><Heart className="h-5 w-5" /><h3 className="font-bold text-ink">Émotion dominante</h3></div><p className="text-sm text-muted">{e.dominantEmotion}</p></Card>
              <Card className="p-5"><div className="mb-1 flex items-center gap-2 text-orange"><TrendingUp className="h-5 w-5" /><h3 className="font-bold text-ink">Évolution récente</h3></div><p className="text-sm text-muted">{e.recentEvolution}</p></Card>
            </div>
            <Card className="mt-4 p-5">
              <div className="mb-3 flex items-center gap-2"><Bell className="h-5 w-5 text-accent" /><h3 className="font-bold text-ink">Alertes</h3></div>
              <div className="space-y-2">{e.alerts.map((a, i) => <div key={i} className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${a.level === "danger" ? "border-danger/30 bg-danger/5 text-ink" : a.level === "warning" ? "border-warning/30 bg-warning/5 text-ink" : "border-line bg-surface2/30 text-muted"}`}><AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${a.level === "danger" ? "text-danger" : a.level === "warning" ? "text-warning" : "text-muted"}`} />{a.text}</div>)}</div>
            </Card>
          </TabPanel>

          {/* THÈMES */}
          <TabPanel value="themes"><ThemesPanel themes={e.themes} /></TabPanel>

          {/* RETOURS */}
          <TabPanel value="retours"><FeedbackList items={subset} onUpdate={updateFb} onAddToPlan={fbAddPlan} /></TabPanel>

          {/* PLAN */}
          <TabPanel value="plan">
            <div className="grid gap-4 lg:grid-cols-3">
              {[{ title: "Quick wins", items: quick, icon: Zap, tone: "success" }, { title: "Projets structurants", items: struct, icon: Building2, tone: "accent" }, { title: "Actions à surveiller", items: watch, icon: Eye, tone: "warning" }].map((col) => (
                <Card key={col.title} className="p-5">
                  <div className={`mb-3 flex items-center gap-2 text-${col.tone}`}><col.icon className="h-5 w-5" /><h3 className="font-bold text-ink">{col.title}</h3></div>
                  <div className="space-y-2">
                    {col.items.map((a) => (
                      <div key={a.t} className="rounded-xl border border-line bg-surface2/30 p-3">
                        <div className="text-sm text-ink">{a.t}</div>
                        <div className="mt-1.5 flex items-center justify-between">
                          <div className="flex gap-1.5"><Badge tone="success">Impact {a.impact}</Badge><Badge tone="default">Effort {a.effort}</Badge></div>
                          <Button variant="ghost" size="sm" onClick={() => addPlan(a.t, a.cat, a.impact, a.effort)}><ListPlus className="h-3.5 w-3.5" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>

            <h3 className="mb-3 mt-6 font-bold text-ink">Matrice impact / effort</h3>
            <Card className="p-5">
              <div className="relative mx-auto max-w-md">
                <svg viewBox="0 0 100 100" className="aspect-square w-full rounded-xl border border-line bg-surface2/30">
                  <line x1="50" y1="4" x2="50" y2="96" stroke="rgba(148,163,184,0.15)" strokeWidth="0.4" /><line x1="4" y1="50" x2="96" y2="50" stroke="rgba(148,163,184,0.15)" strokeWidth="0.4" />
                  <text x="26" y="11" fill="#34d399" fontSize="3" textAnchor="middle" opacity="0.85">Quick wins</text>
                  <text x="74" y="11" fill="#a78bfa" fontSize="3" textAnchor="middle" opacity="0.85">Projets structurants</text>
                  <text x="26" y="95" fill="#94a3b5" fontSize="3" textAnchor="middle" opacity="0.85">Secondaires</text>
                  <text x="74" y="95" fill="#fbbf24" fontSize="3" textAnchor="middle" opacity="0.85">À planifier</text>
                  {[...quick, ...struct, ...watch].map((a, i) => <circle key={i} cx={a.x} cy={100 - a.y} r="2.6" fill={a.cat === "Quick win" ? "#34d399" : a.cat === "Projet structurant" ? "#a78bfa" : "#fbbf24"} stroke="#0b0e1c" strokeWidth="0.5" />)}
                </svg>
                <span className="absolute -bottom-0.5 right-1 text-[10px] text-muted">Effort →</span><span className="absolute left-1 top-0 text-[10px] text-muted">↑ Impact</span>
              </div>
            </Card>

            {plan.length > 0 && (
              <Card className="mt-4 p-5">
                <h3 className="mb-3 font-bold text-ink">Mon plan d'action ({plan.length})</h3>
                <div className="space-y-2">{plan.map((p) => <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface2/30 px-3 py-2 text-sm"><span className="text-ink">{p.title}</span><div className="flex gap-1.5"><Badge tone="accent">{p.category}</Badge><Badge tone="default">{p.status}</Badge></div></div>)}</div>
              </Card>
            )}

            <h3 className="mb-3 mt-6 font-bold text-ink">Feuille de route 30 / 60 / 90 jours</h3>
            <Roadmap phases={e.roadmap} />
          </TabPanel>

          {/* RAPPORT */}
          <TabPanel value="rapport">
            <div className="mb-4 flex justify-end"><Button variant="primary" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4" /> Imprimer / Exporter en PDF</Button></div>
            <Card className="p-0">
              <div id="print-report" className="space-y-6 p-7 md:p-10">
                <header className="border-b border-line pb-4"><div className="flex items-center gap-2 text-accent"><MessagesSquare className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-widest">VoicePulse · Customer Voice Intelligence</span></div><h2 className="mt-2 text-2xl font-extrabold text-ink">Rapport d'analyse de la voix du client</h2><p className="text-sm text-muted">{e.title} · {e.service} · {formatDate(e.createdAt)}</p></header>
                <Section title="Contexte de l'analyse">{e.reportContext}</Section>
                <Section title="Données simulées analysées">{e.total} retours simulés sur la période « {e.period} ». {e.hypothesisNote}</Section>
                <div><H3>Satisfaction globale</H3><p className="text-sm text-muted">Satisfaction estimée : <b className="text-ink">{e.satisfaction} %</b> · Positifs {e.posCount} · Neutres {e.neuCount} · Négatifs {e.negCount} ({e.negPct} %).</p></div>
                <List title="Thèmes principaux" items={e.themes.slice(0, 5).map((t) => `${t.label} — ${t.mentions} mentions (${t.evolution >= 0 ? "+" : ""}${t.evolution}%)`)} />
                <List title="Irritants prioritaires" items={e.themes.filter((t) => t.priority === "critique" || t.priority === "haute").map((t) => `${t.label} — ${t.action}`)} />
                <Section title="Évolution des tendances">{e.recentEvolution}</Section>
                <Section title="Recommandations">{e.mainReco}</Section>
                <List title="Plan d'action" items={[...e.quickWins.slice(0, 3), ...e.structurants.slice(0, 2)]} />
                <List title="Indicateurs de suivi" items={e.indicators} />
                <Section title="Limites du mode démonstration">Les retours analysés sont entièrement simulés et ne constituent pas de vrais avis clients. L'analyse de sentiment automatique est indicative et doit être validée par les équipes.</Section>
                <Section title="Prochaines étapes">Partager les irritants prioritaires aux équipes concernées, lancer les quick wins et mesurer l'évolution de la satisfaction.</Section>
              </div>
            </Card>
          </TabPanel>
        </div>
      </Tabs>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) { return <div><H3>{title}</H3><p className="text-sm leading-relaxed text-muted">{children}</p></div>; }
function H3({ children }: { children: React.ReactNode }) { return <h3 className="mb-1.5 text-sm font-bold uppercase tracking-wide text-accent">{children}</h3>; }
function List({ title, items }: { title: string; items: string[] }) { return <div><H3>{title}</H3><ul className="space-y-1 text-sm text-muted">{items.map((i) => <li key={i} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />{i}</li>)}</ul></div>; }
