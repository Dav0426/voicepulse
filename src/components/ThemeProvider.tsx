import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

type Theme = "dark" | "light";
interface Ctx { theme: Theme; toggle: () => void; animations: boolean; setAnimations: (v: boolean) => void; }
const ThemeCtx = createContext<Ctx>({ theme: "dark", toggle: () => {}, animations: true, setAnimations: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("voicepulse.theme") as Theme) || "dark");
  const [animations, setAnim] = useState<boolean>(() => localStorage.getItem("voicepulse.anim") !== "off");
  useEffect(() => { const r = document.documentElement; r.classList.toggle("dark", theme === "dark"); r.classList.toggle("light", theme === "light"); localStorage.setItem("voicepulse.theme", theme); }, [theme]);
  useEffect(() => { document.documentElement.classList.toggle("reduce-motion", !animations); localStorage.setItem("voicepulse.anim", animations ? "on" : "off"); }, [animations]);
  return <ThemeCtx.Provider value={{ theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")), animations, setAnimations: setAnim }}>{children}</ThemeCtx.Provider>;
}
export const useTheme = () => useContext(ThemeCtx);
