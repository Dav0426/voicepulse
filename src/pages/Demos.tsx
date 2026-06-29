import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Card, Button, Badge, PageHeader, DemoNote } from "../components/ui";
import { Icon } from "../components/Icon";
import { DEMO_CASES } from "../data/demo";

const satTone = (s: number) => (s < 65 ? "danger" : s < 78 ? "warning" : "success");

export default function Demos() {
  const nav = useNavigate();
  return (
    <div>
      <PageHeader title="Démonstrations" subtitle="Cinq analyses complètes de la voix du client, prêtes à explorer." />
      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_CASES.map((c) => (
          <Card key={c.id} className="flex flex-col p-6">
            <div className="mb-3 flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent"><Icon name={c.icon} className="h-5 w-5" /></span><Badge tone={satTone(c.sat) as never}>Satisfaction {c.sat} %</Badge></div>
            <h3 className="text-lg font-bold text-ink">{c.title}</h3>
            <p className="mt-1 flex-1 text-sm text-muted">Irritant principal : {c.irritant}.</p>
            <div className="mt-3"><span className="chip">Action : {c.action}</span></div>
            <Button variant="primary" className="mt-5 w-full" onClick={() => nav(`/analyse/${c.id}`)}>Ouvrir l'analyse <ArrowRight className="h-4 w-4" /></Button>
          </Card>
        ))}
      </div>
      <DemoNote className="mt-6 text-center" />
    </div>
  );
}
