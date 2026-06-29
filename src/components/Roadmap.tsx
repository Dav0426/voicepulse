import { Calendar, User, Package, Target, Flag } from "lucide-react";
import { Badge } from "./ui";
import type { RoadmapPhase } from "../lib/types";

const pTone = (p: RoadmapPhase["priority"]) => (p === "haute" ? "danger" : p === "moyenne" ? "warning" : "default");

export function Roadmap({ phases }: { phases: RoadmapPhase[] }) {
  return (
    <div className="relative space-y-4">
      <div className="absolute left-[18px] top-2 bottom-2 hidden w-px bg-line md:block" />
      {phases.map((p, i) => (
        <div key={p.range} className="relative md:pl-12">
          <span className="absolute left-0 top-1 hidden h-9 w-9 place-items-center rounded-full border border-accent/40 bg-surface text-sm font-bold text-accent md:grid">{i + 1}</span>
          <div className="card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-accent" /><h4 className="font-bold text-ink">{p.range}</h4><span className="text-sm text-muted">· {p.goal}</span></div>
              <Badge tone={pTone(p.priority) as never}><Flag className="h-3 w-3" /> {p.priority}</Badge>
            </div>
            <ul className="mb-3 grid gap-1.5 sm:grid-cols-2">{p.actions.map((a) => <li key={a} className="flex items-start gap-2 text-sm text-muted"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{a}</li>)}</ul>
            <div className="grid gap-2 border-t border-line pt-3 text-xs sm:grid-cols-3">
              <span className="flex items-center gap-1.5 text-muted"><User className="h-3.5 w-3.5 text-cyan" /> {p.responsable}</span>
              <span className="flex items-center gap-1.5 text-muted"><Package className="h-3.5 w-3.5 text-orange" /> {p.livrable}</span>
              <span className="flex items-center gap-1.5 text-muted"><Target className="h-3.5 w-3.5 text-success" /> {p.indicateur}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
