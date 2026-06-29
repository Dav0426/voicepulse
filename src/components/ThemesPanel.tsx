import { useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Sparkles, AlertTriangle } from "lucide-react";
import type { ThemeStat } from "../lib/types";
import { Card, Badge } from "./ui";
import { SENT_LABEL, sentTone, priorityTone } from "../lib/labels";
import { cn } from "../lib/utils";

const QUAD = (freq: number, impact: number) =>
  impact >= 50 ? (freq >= 50 ? "Chantier prioritaire" : "À surveiller") : freq >= 50 ? "Quick win" : "Sujet secondaire";
const quadColor = (q: string) => (q === "Chantier prioritaire" ? "#f87171" : q === "Quick win" ? "#34d399" : q === "À surveiller" ? "#fbbf24" : "#94a3b5");

export function ThemesPanel({ themes }: { themes: ThemeStat[] }) {
  const [sel, setSel] = useState<ThemeStat>(themes[0]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Classement */}
        <Card className="p-5">
          <h3 className="mb-3 font-bold text-ink">Classement des thèmes</h3>
          <div className="space-y-2">
            {themes.map((t, i) => (
              <button key={t.theme} onClick={() => setSel(t)} className={cn("flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all focus-ring", sel.theme === t.theme ? "border-accent/50 bg-accent/5" : "border-line hover:border-accent/30")}>
                <span className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-surface2 text-xs font-bold text-muted">{i + 1}</span><span className="font-medium text-ink">{t.label}</span></span>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-muted">{t.mentions}</span>
                  <span className={cn("flex items-center gap-0.5 text-xs", t.evolution >= 0 ? "text-danger" : "text-success")}>{t.evolution >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}{Math.abs(t.evolution)}%</span>
                </span>
              </button>
            ))}
          </div>
        </Card>

        {/* Matrice */}
        <Card className="p-5">
          <h3 className="mb-3 font-bold text-ink">Matrice fréquence × impact</h3>
          <div className="relative">
            <svg viewBox="0 0 100 100" className="aspect-square w-full rounded-xl border border-line bg-surface2/30">
              <line x1="50" y1="4" x2="50" y2="96" stroke="rgba(148,163,184,0.15)" strokeWidth="0.4" />
              <line x1="4" y1="50" x2="96" y2="50" stroke="rgba(148,163,184,0.15)" strokeWidth="0.4" />
              <text x="26" y="11" fill="#fbbf24" fontSize="3" textAnchor="middle" opacity="0.85">À surveiller</text>
              <text x="74" y="11" fill="#f87171" fontSize="3" textAnchor="middle" opacity="0.85">Chantiers prioritaires</text>
              <text x="26" y="95" fill="#94a3b5" fontSize="3" textAnchor="middle" opacity="0.85">Secondaires</text>
              <text x="74" y="95" fill="#34d399" fontSize="3" textAnchor="middle" opacity="0.85">Quick wins</text>
              {themes.map((t) => {
                const q = QUAD(t.freq, t.impact);
                return (
                  <g key={t.theme} className="cursor-pointer" onClick={() => setSel(t)}>
                    <circle cx={t.freq} cy={100 - t.impact} r={sel.theme === t.theme ? 4 : 2.8} fill={quadColor(q)} stroke="#0b0e1c" strokeWidth="0.5" opacity={sel.theme === t.theme ? 1 : 0.8} />
                  </g>
                );
              })}
            </svg>
            <span className="absolute -bottom-0.5 right-1 text-[10px] text-muted">Fréquence →</span>
            <span className="absolute left-1 top-0 text-[10px] text-muted">↑ Impact</span>
          </div>
        </Card>
      </div>

      {/* Nuage de thèmes */}
      <Card className="p-5">
        <h3 className="mb-3 font-bold text-ink">Nuage de thèmes</h3>
        <div className="flex flex-wrap items-center gap-2.5">
          {themes.map((t) => (
            <button key={t.theme} onClick={() => setSel(t)} className="rounded-full border px-3 py-1.5 font-semibold transition-all hover:brightness-110 focus-ring"
              style={{ fontSize: `${12 + (t.mentions / Math.max(...themes.map((x) => x.mentions))) * 12}px`, color: quadColor(QUAD(t.freq, t.impact)), borderColor: `${quadColor(QUAD(t.freq, t.impact))}55`, background: `${quadColor(QUAD(t.freq, t.impact))}14` }}>
              {t.label} <span className="opacity-60">{t.mentions}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Détail */}
      <motion.div key={sel.theme} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-ink">{sel.label}</h3>
            <div className="flex flex-wrap gap-2">
              <Badge tone={sentTone(sel.dominant) as never}>{SENT_LABEL[sel.dominant]}</Badge>
              <Badge tone={priorityTone(sel.priority) as never}>Priorité {sel.priority}</Badge>
              <Badge tone={sel.evolution >= 0 ? "danger" : "success"}>{sel.evolution >= 0 ? "+" : ""}{sel.evolution}%</Badge>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-surface2/30 p-3 text-center"><div className="text-2xl font-extrabold text-ink">{sel.mentions}</div><div className="text-xs text-muted">mentions</div></div>
            <div className="sm:col-span-2">
              <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-danger"><AlertTriangle className="h-4 w-4" /> Causes possibles</div>
              <ul className="grid gap-1 sm:grid-cols-2">{sel.causes.map((c) => <li key={c} className="text-sm text-muted">• {c}</li>)}</ul>
            </div>
          </div>
          <div className="mt-3 border-t border-line pt-3">
            <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-accent"><Sparkles className="h-4 w-4" /> Recommandations</div>
            <div className="flex flex-wrap gap-2">{sel.recos.map((r) => <span key={r} className="chip">{r}</span>)}</div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
