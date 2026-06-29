import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, RadialBarChart, RadialBar,
  PieChart, Pie, Legend, AreaChart, Area, CartesianGrid,
} from "recharts";
import type { RadarPoint, TrendPoint } from "../lib/types";

export const C = {
  accent: "#a78bfa", cyan: "#22d3ee", orange: "#fb923c", success: "#34d399", warning: "#fbbf24", danger: "#f87171",
  grid: "rgba(148,163,184,0.18)", axis: "#94a3b5",
};
const tip = {
  contentStyle: { background: "#121327", border: "1px solid rgba(148,163,184,0.25)", borderRadius: 12, fontSize: 12, color: "#e7ecf6" },
  labelStyle: { color: "#e7ecf6", fontWeight: 600 }, itemStyle: { color: "#cbd5e1" }, cursor: { fill: "rgba(148,163,184,0.08)" },
};

export function HBars({ data, color = C.accent, suffix = "", max }: { data: { label?: string; name?: string; value: number }[]; color?: string; suffix?: string; max?: number }) {
  const rows = data.map((d) => ({ name: d.label ?? d.name ?? "", value: d.value }));
  return (
    <ResponsiveContainer width="100%" height={Math.max(150, rows.length * 42)}>
      <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 28 }}>
        <XAxis type="number" hide domain={max ? [0, max] : undefined} />
        <YAxis type="category" dataKey="name" width={165} tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip {...tip} formatter={(v: any) => [`${v}${suffix}`, ""]} />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={15} fill={color} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function RadarBlock({ data, color = C.accent }: { data: RadarPoint[]; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={270}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke={C.grid} />
        <PolarAngleAxis dataKey="axis" tick={{ fill: C.axis, fontSize: 11 }} />
        <Radar dataKey="value" stroke={color} fill={color} fillOpacity={0.3} />
        <Tooltip {...tip} formatter={(v: any) => [`${v} / 100`, ""]} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function Gauge({ value, label }: { value: number; label?: string }) {
  const data = [{ name: "v", value, fill: C.accent }];
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={170}>
        <RadialBarChart innerRadius="72%" outerRadius="100%" data={data} startAngle={210} endAngle={-30}>
          <defs><linearGradient id="vpGauge" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={C.cyan} /><stop offset="100%" stopColor={C.accent} /></linearGradient></defs>
          <RadialBar background={{ fill: "rgba(148,163,184,0.12)" }} dataKey="value" cornerRadius={20} fill="url(#vpGauge)" />
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-3"><span className="text-4xl font-extrabold text-ink">{value}</span><span className="text-xs text-muted">{label || "% satisfait"}</span></div>
    </div>
  );
}

export function Donut({ data }: { data: { name: string; value: number }[] }) {
  const colors = [C.success, C.cyan, C.danger];
  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">{data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie>
        <Legend wrapperStyle={{ fontSize: 11, color: C.axis }} />
        <Tooltip {...tip} formatter={(v: any, n: any) => [`${v} %`, n]} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SentimentTrend({ data }: { data: TrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ left: -16, right: 12, top: 8 }}>
        <defs>
          <linearGradient id="gPos" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.success} stopOpacity={0.5} /><stop offset="100%" stopColor={C.success} stopOpacity={0} /></linearGradient>
          <linearGradient id="gNeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.danger} stopOpacity={0.5} /><stop offset="100%" stopColor={C.danger} stopOpacity={0} /></linearGradient>
          <linearGradient id="gNeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.cyan} stopOpacity={0.4} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0} /></linearGradient>
        </defs>
        <CartesianGrid stroke={C.grid} vertical={false} />
        <XAxis dataKey="period" tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: C.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip {...tip} />
        <Legend wrapperStyle={{ fontSize: 11, color: C.axis }} />
        <Area type="monotone" dataKey="positif" name="Positif" stroke={C.success} strokeWidth={2} fill="url(#gPos)" />
        <Area type="monotone" dataKey="neutre" name="Neutre" stroke={C.cyan} strokeWidth={2} fill="url(#gNeu)" />
        <Area type="monotone" dataKey="negatif" name="Négatif" stroke={C.danger} strokeWidth={2} fill="url(#gNeg)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
