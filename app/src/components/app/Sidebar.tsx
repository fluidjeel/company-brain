"use client";

import { type EncyclopediaEntry } from "@/lib/content";
import { Sun, Moon, Layers, Globe, Cpu, Brain, Database, Plug, Shield, Grid3X3, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";

interface SidebarProps {
  entries: EncyclopediaEntry[];
  activeSlug: string;
  onSelect: (slug: string) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  open: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const planeIcons: Record<string, React.ReactNode> = {
  overview: <BookOpen size={18} />,
  experience: <Globe size={18} />,
  "domain-intelligence": <Cpu size={18} />,
  "enterprise-cognition": <Brain size={18} />,
  "knowledge-fabric": <Database size={18} />,
  "systems-of-record": <Plug size={18} />,
  "trust-operations": <Shield size={18} />,
  "cross-cutting": <Grid3X3 size={18} />,
};

const planeDot: Record<string, string> = {
  violet: "bg-purple-500",
  blue: "bg-blue-500",
  cyan: "bg-cyan-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  slate: "bg-slate-500",
};

export function Sidebar({ entries, activeSlug, onSelect, theme, onToggleTheme, open, collapsed, onToggleCollapse }: SidebarProps) {
  const w = collapsed ? "w-[56px]" : "w-[260px]";

  return (
    <aside className={`fixed top-0 left-0 bottom-0 ${w} bg-[var(--card)] border-r border-[var(--border)] z-50 flex flex-col transition-all duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      {/* Collapse toggle */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--muted)] transition-colors z-10 shadow-sm"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Brand */}
      {!collapsed ? (
        <div className="p-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
              <Layers size={14} className="text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-[13px] text-[var(--fg)] truncate">Company Brain</div>
              <div className="text-[10px] text-[var(--muted-fg)]">Enterprise Cognition</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 border-b border-[var(--border)] flex justify-center">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Layers size={14} className="text-white" />
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {entries.map((entry) => (
          <button
            key={entry.slug}
            onClick={() => onSelect(entry.slug)}
            title={collapsed ? entry.title : undefined}
            className={`w-full text-left rounded-lg transition-all mb-0.5 group ${
              collapsed ? "p-2 flex justify-center" : "px-2.5 py-2"
            } ${
              activeSlug === entry.slug
                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                : "text-[var(--muted-fg)] hover:bg-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            {collapsed ? (
              <span className={activeSlug === entry.slug ? "text-indigo-600 dark:text-indigo-400" : ""}>
                {planeIcons[entry.planeColor] || <BookOpen size={18} />}
              </span>
            ) : (
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${planeDot[entry.planeColor] || "bg-slate-400"}`} />
                <span className="truncate text-[13px] font-medium">{entry.title}</span>
              </div>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className={`border-t border-[var(--border)] ${collapsed ? "p-3 flex flex-col items-center gap-2" : "p-3 flex items-center justify-between"}`}>
        <button
          onClick={onToggleTheme}
          className={`rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] transition-colors ${collapsed ? "p-1.5" : "px-2.5 py-1.5 text-xs font-medium"}`}
          title={theme === "dark" ? "Switch to light" : "Switch to dark"}
        >
          {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
        </button>
        {!collapsed && <span className="text-[10px] text-[var(--muted-fg)]">v2.0</span>}
      </div>
    </aside>
  );
}
