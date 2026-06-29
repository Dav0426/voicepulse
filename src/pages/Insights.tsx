import { Lightbulb, Smile } from "lucide-react";
import { Card, Badge, PageHeader, DemoNote } from "../components/ui";
import { SentimentTrend, HBars, C } from "../components/Charts";
import { INSIGHT_OF_WEEK, AVG_SAT, OVERVIEW_TREND, INSI_SOURCES, NEG_BY_CHANNEL, BEST_ACTIONS, VOLUME_BY_PERIOD, TOP_IRRITANTS, TOP_THEMES_STAT } from "../data/demo";

export default function Insights() {
  return (
    <div>
      <PageHeader title="Insights" subtitle="Une lecture transversale des retours simulés pour orienter les actions d'amélioration." />
      <Card className="mb-5 border-accent/30 bg-accent/5 p-5"><div className="mb-1 flex items-center gap-2 text-accent"><Lightbulb className="h-5 w-5" /><h3 className="font-bold text-ink">Insight de la semaine</h3><Badge tone="accent">Nouveau</Badge></div><p className="text-sm leading-relaxed text-ink">{INSIGHT_OF_WEEK}</p></Card>

      <Card className="mb-4 flex items-center justify-between p-5"><div><div className="text-sm text-muted">Satisfaction moyenne</div><div className="mt-1 text-3xl font-extrabold text-ink">{AVG_SAT} %</div></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent"><Smile className="h-5 w-5" /></span></Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 lg:col-span-2"><h3 className="mb-3 font-bold text-ink">Évolution du sentiment</h3><SentimentTrend data={OVERVIEW_TREND} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold text-ink">Principales sources d'insatisfaction</h3><HBars data={INSI_SOURCES} color={C.danger} suffix=" %" max={26} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold text-ink">Canaux générant le plus de retours négatifs</h3><HBars data={NEG_BY_CHANNEL} color={C.orange} suffix=" %" max={36} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold text-ink">Top 5 des thèmes</h3><HBars data={TOP_THEMES_STAT} color={C.accent} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold text-ink">Top 5 des irritants</h3><HBars data={TOP_IRRITANTS.length ? TOP_IRRITANTS : TOP_THEMES_STAT} color={C.warning} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold text-ink">Actions au meilleur impact estimé</h3><HBars data={BEST_ACTIONS} color={C.success} suffix=" /100" max={100} /></Card>
        <Card className="p-5"><h3 className="mb-3 font-bold text-ink">Volume de retours par période</h3><HBars data={VOLUME_BY_PERIOD} color={C.cyan} /></Card>
      </div>
      <DemoNote className="mt-6 text-center" />
    </div>
  );
}
