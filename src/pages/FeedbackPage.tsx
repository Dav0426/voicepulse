import { useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import { Card, Button, Badge, Textarea, Select, Field, PageHeader, DemoNote } from "../components/ui";
import { FeedbackList } from "../components/FeedbackList";
import { THEME_META } from "../data/feedback";
import { classify } from "../lib/engine";
import { loadFeedback, upsertFeedback, deleteFeedback, addPlanItem } from "../lib/storage";
import { SENT_LABEL, sentTone, CANAUX } from "../lib/labels";
import { uid } from "../lib/utils";
import type { Feedback } from "../lib/types";

export default function FeedbackPage() {
  const [items, setItems] = useState<Feedback[]>(() => loadFeedback());
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [canal, setCanal] = useState("Avis en ligne");
  const [score, setScore] = useState(3);

  const preview = text.trim().length > 4 ? classify(text) : null;

  function add() {
    if (text.trim().length < 5) return;
    const c = classify(text);
    const fb: Feedback = {
      id: uid("fb"), date: new Date().toISOString(), canal, service: "Service client", text: text.trim(),
      theme: c.theme, sentiment: c.sentiment, intensity: c.score <= 2 ? 4 : 2, priority: c.priority,
      status: "nouveau", score: score || c.score, action: c.action, keywords: c.keywords,
    };
    setItems(upsertFeedback(fb)); setText(""); setScore(3); setOpen(false);
  }

  return (
    <div>
      <PageHeader title="Retours clients" subtitle="Parcourez, filtrez et gérez les retours simulés. Ajoutez un retour : il est classé automatiquement."
        action={<Button variant="primary" onClick={() => setOpen((v) => !v)}><Plus className="h-4 w-4" /> Ajouter un retour simulé</Button>} />

      {open && (
        <Card className="mb-5 p-5">
          <div className="mb-3 flex items-center justify-between"><h3 className="font-bold text-ink">Nouveau retour simulé</h3><button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface2/60 hover:text-ink"><X className="h-4 w-4" /></button></div>
          <Field label="Texte du retour"><Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex : J'ai attendu très longtemps avant d'avoir une réponse…" /></Field>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Field label="Canal"><Select value={canal} onChange={(e) => setCanal(e.target.value)}>{CANAUX.map((c) => <option key={c}>{c}</option>)}</Select></Field>
            <Field label="Score de satisfaction"><Select value={score} onChange={(e) => setScore(+e.target.value)}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}</Select></Field>
          </div>
          {preview && (
            <div className="mt-3 rounded-xl border border-accent/30 bg-accent/5 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-accent"><Sparkles className="h-3.5 w-3.5" /> Classification automatique</div>
              <div className="flex flex-wrap gap-2"><Badge tone="default">{THEME_META[preview.theme].label}</Badge><Badge tone={sentTone(preview.sentiment) as never}>{SENT_LABEL[preview.sentiment]}</Badge><Badge tone={preview.priority === "faible" ? "success" : preview.priority === "moyenne" ? "warning" : "danger"}>Priorité {preview.priority}</Badge></div>
              <p className="mt-2 text-xs text-muted">Recommandation : {preview.action}</p>
            </div>
          )}
          <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Annuler</Button><Button variant="primary" onClick={add} disabled={text.trim().length < 5}>Ajouter</Button></div>
        </Card>
      )}

      <FeedbackList items={items} onUpdate={(f) => setItems(upsertFeedback(f))} onDelete={(id) => setItems(deleteFeedback(id))} onAddToPlan={(f) => addPlanItem({ id: uid(), title: `Traiter : ${f.text.slice(0, 40)}…`, category: "Quick win", impact: "moyen", effort: "faible", urgence: "haute", owner: "Responsable CX", kpi: "CSAT", dueDate: "30 j", status: "À faire" })} />
      <DemoNote className="mt-4 text-center" />
    </div>
  );
}
