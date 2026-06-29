import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard, PlusCircle, MessagesSquare, Tags, FlaskConical, BarChart3,
  ShieldCheck, Settings as SettingsIcon, AudioLines, Sun, Moon, Menu, X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { cn } from "../lib/utils";

const NAV = [
  { to: "/", label: "Vue d'ensemble", icon: LayoutDashboard, end: true },
  { to: "/nouvelle", label: "Nouvelle analyse", icon: PlusCircle },
  { to: "/retours", label: "Retours clients", icon: MessagesSquare },
  { to: "/themes", label: "Thèmes et irritants", icon: Tags },
  { to: "/demos", label: "Démonstrations", icon: FlaskConical },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/responsable", label: "IA responsable", icon: ShieldCheck },
  { to: "/parametres", label: "Paramètres", icon: SettingsIcon },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-cyan text-[#1a0a2e] shadow-glow"><AudioLines className="h-[18px] w-[18px]" strokeWidth={2.4} /></span>
      <div className="leading-tight"><div className="font-extrabold tracking-tight text-ink">VoicePulse</div><div className="text-[10px] uppercase tracking-widest text-muted">Customer Voice Intelligence</div></div>
    </div>
  );
}
function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-1">
      {NAV.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} onClick={onNavigate} className={({ isActive }) => cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all focus-ring", isActive ? "bg-accent/15 text-accent shadow-[inset_0_0_0_1px_hsl(var(--accent)/0.3)]" : "text-muted hover:bg-surface2/60 hover:text-ink")}>
          <item.icon className="h-[18px] w-[18px] shrink-0" />{item.label}
        </NavLink>
      ))}
    </nav>
  );
}
function Topbar({ onMenu }: { onMenu: () => void }) {
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur-xl md:px-8">
      <button onClick={onMenu} className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-surface2/60 hover:text-ink focus-ring lg:hidden"><Menu className="h-5 w-5" /></button>
      <div className="flex flex-1 items-center justify-end gap-2">
        <span className="hidden items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> Mode démo</span>
        <button onClick={toggle} className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-surface2/60 hover:text-ink focus-ring" title="Changer de thème">{theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}</button>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface2/50 py-1 pl-1 pr-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-cyan text-xs font-bold text-[#1a0a2e]">EM</span><div className="hidden leading-tight sm:block"><div className="text-xs font-semibold text-ink">Émilie M.</div><div className="text-[10px] text-muted">CX Insights Lead</div></div></div>
      </div>
    </header>
  );
}
export default function Layout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-bg">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-surface/40 px-3 py-5 lg:flex">
        <Logo /><div className="mt-7 flex-1"><NavItems /></div>
        <div className="rounded-xl border border-line bg-surface2/40 p-3 text-[11px] leading-relaxed text-muted">Mode démonstration : retours et analyses générés localement à partir de données simulées.</div>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-line bg-surface px-3 py-5">
            <div className="flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-surface2/60 hover:text-ink"><X className="h-5 w-5" /></button></div>
            <div className="mt-7 flex-1"><NavItems onNavigate={() => setOpen(false)} /></div>
          </aside>
        </div>
      )}
      <div className="lg:pl-64"><Topbar onMenu={() => setOpen(true)} /><main className="mx-auto max-w-6xl px-4 py-7 md:px-8"><Outlet /></main></div>
    </div>
  );
}
