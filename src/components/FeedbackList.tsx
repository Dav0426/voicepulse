import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, CircleCheck, CircleDot, ListPlus, Trash2, MessageSquare } from "lucide-react";
import type { Feedback, FbStatus } from "../lib/types";
import { Card, Badge, Input, Select, Button } from "./ui";
import { THEME_META } from "../data/feedback";
import { SENT_LABEL, sentTone, priorityTone, scoreColor, CANAUX } from "../lib/labels";
import { formatDate, cn } from "../lib/utils";

const statusTone = (s: FbStatus) => (s === "résolu" ? "success" : s === "à traiter" ? "warning" : "default");
const inPeriod = (iso: string, days: number) => Date.now() - +new Date(iso) <= days * 86400000;

export function FeedbackList({ items, onUpdate, onAddToPlan, onDelete }: {
  items: Feedback[];
  onUpdate: (f: Feedback) => void;
  onAddToPlan?: (f: Feedback) => void;
  onDelete?: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState("all");
  const [sent, setSent] = useState("all");
  const [period, setPeriod] = useState("all");
  const [canal, setCanal] = useState("all");
  const [prio, setPrio] = useState("all");
  const [sel, setSel] = useState<Feedback | null>(null);
  const [toast, setToast] = useState("");

  const filtered = useMemo(() => items.filter((f) => {
    const mq = f.text.toLowerCase().includes(q.toLowerCase());
    const mt = theme === "all" || f.theme === theme;
    const ms = sent === "all" || (sent === "pos" ? f.score >= 4 : sent === "neu" ? f.score === 3 : f.score <= 2);
    const mc = canal === "all" || f.canal === canal;
    const mp = prio === "all" || f.priority === prio;
    const mper = period === "all" || inPeriod(f.date, +period);
    return mq && mt && ms && mc && mp && mper;
  }), [items, q, theme, sent, period, canal, prio]);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2000); };
  const setStatus = (f: Feedback, status: FbStatus) => { const u = { ...f, status }; onUpdate(u); setSel(u); flash(`Marqué « ${status} » ✓`); };

  return (
    <div>
      {toast && <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl border border-success/40 bg-success/15 px-4 py-2.5 text-sm font-medium text-success shadow-card animate-in">{toast}</div>}
      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          <div className="relative lg:col-span-2"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="pl-9" /></div>
          <Select value={theme} onChange={(e) => setTheme(e.target.value)}><option value="all">Tous thèmes</option>{Object.entries(THEME_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select>
          <Select value={sent} onChange={(e) => setSent(e.target.value)}><option value="all">Tous sentiments</option><option value="pos">Positif</option><option value="neu">Neutre</option><option value="neg">Négatif</option></Select>
          <Select value={period} onChange={(e) => setPeriod(e.target.value)}><option value="all">Toute période</option><option value="7">7 jours</option><option value="30">30 jours</option><option value="90">3 mois</option><option value="180">6 mois</option></Select>
          <Select value={canal} onChange={(e) => setCanal(e.target.value)}><option value="all">Tous canaux</option>{CANAUX.map((c) => <option key={c} value={c}>{c}</option>)}</Select>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-muted">{filtered.length} retour(s)</span>
          <Select value={prio} onChange={(e) => setPrio(e.target.value)} className="h-9 w-auto"><option value="all">Toutes priorités</option><option value="critique">Critique</option><option value="haute">Haute</option><option value="moyenne">Moyenne</option><option value="faible">Faible</option></Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="grid place-items-center p-14 text-center"><MessageSquare className="mb-3 h-9 w-9 text-muted/50" /><p className="text-muted">Aucun retour ne correspond à ces filtres.</p></Card>
      ) : (
        <div className="grid gap-2.5">
          {filtered.slice(0, 60).map((f) => (
            <Card key={f.id} className="flex items-start gap-3 p-4">
              <button onClick={() => setSel(f)} className="min-w-0 flex-1 text-left focus-ring rounded-lg">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <Badge tone={sentTone(f.sentiment) as never}>{SENT_LABEL[f.sentiment]}</Badge>
                  <Badge tone="default">{THEME_META[f.theme].label}</Badge>
                  <Badge tone={priorityTone(f.priority) as never}>{f.priority}</Badge>
                  {f.status !== "nouveau" && <Badge tone={statusTone(f.status) as never}>{f.status}</Badge>}
                  <span className={cn("text-xs font-bold", scoreColor(f.score))}>{f.score}/5</span>
                </div>
                <p className="truncate text-sm text-ink">« {f.text} »</p>
                <p className="mt-0.5 text-xs text-muted">{f.canal} · {f.service} · {formatDate(f.date)}</p>
              </button>
              {onDelete && <Button variant="ghost" size="sm" onClick={() => onDelete(f.id)} className="hover:text-danger"><Trash2 className="h-4 w-4" /></Button>}
            </Card>
          ))}
        </div>
      )}

      <AnimatePresence>
        {sel && (
          <motion.div className="fixed inset-0 z-50 flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSel(null)} />
            <motion.aside initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 32 }} className="relative h-full w-full max-w-md overflow-y-auto border-l border-line bg-surface p-6">
              <div className="mb-3 flex items-start justify-between">
                <h3 className="font-bold text-ink">Retour client</h3>
                <button onClick={() => setSel(null)} className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-surface2/60 hover:text-ink"><X className="h-5 w-5" /></button>
              </div>
              <div className="rounded-xl border border-line bg-surface2/30 p-4 text-sm italic text-ink">« {sel.text} »</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={sentTone(sel.sentiment) as never}>{SENT_LABEL[sel.sentiment]}</Badge>
                <Badge tone="default">{THEME_META[sel.theme].label}</Badge>
                <Badge tone={priorityTone(sel.priority) as never}>Priorité {sel.priority}</Badge>
                <Badge tone={statusTone(sel.status) as never}>{sel.status}</Badge>
              </div>
              <Row label="Score de satisfaction"><span className={cn("font-bold", scoreColor(sel.score))}>{sel.score} / 5</span></Row>
              <Row label="Canal · Service">{sel.canal} · {sel.service}</Row>
              <Row label="Date">{formatDate(sel.date)}</Row>
              <Row label="Mots-clés détectés"><div className="flex flex-wrap gap-1.5">{(sel.keywords.length ? sel.keywords : ["—"]).map((k) => <span key={k} className="chip">{k}</span>)}</div></Row>
              <Row label="Recommandation">{sel.action}</Row>
              <div className="mt-5 space-y-2 border-t border-line pt-4">
                <div className="flex gap-2">
                  <Button variant={sel.status === "à traiter" ? "primary" : "secondary"} size="sm" className="flex-1" onClick={() => setStatus(sel, "à traiter")}><CircleDot className="h-4 w-4" /> À traiter</Button>
                  <Button variant={sel.status === "résolu" ? "primary" : "secondary"} size="sm" className="flex-1" onClick={() => setStatus(sel, "résolu")}><CircleCheck className="h-4 w-4" /> Résolu</Button>
                </div>
                {onAddToPlan && <Button variant="outline" size="sm" className="w-full" onClick={() => { onAddToPlan(sel); flash("Ajouté au plan d'action ✓"); }}><ListPlus className="h-4 w-4" /> Ajouter au plan d'action</Button>}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="mt-3"><div className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</div><div className="text-sm text-ink">{children}</div></div>;
}
