"use client";

import React, { useState } from "react";
import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CalendarCheck2,
  ClipboardCheck,
  Clapperboard,
  Code2,
  FolderGit2,
  Home,
  Map,
  Menu,
  NotebookPen,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompanion } from "@/components/companion-provider";

export type AppSection =
  | "dashboard"
  | "skills"
  | "leetcode"
  | "academy"
  | "mentor"
  | "agentic"
  | "nqt"
  | "projects"
  | "planner"
  | "roadmap"
  | "progress"
  | "notes"
  | "settings";

interface NavItem {
  id: AppSection;
  label: string;
  chapter: string;
  icon: React.ComponentType<{ className?: string }>;
  pill: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "roadmap", label: "2027 Annual Roadmap", chapter: "01", icon: Map, pill: "bg-yellow" },
  { id: "dashboard", label: "Career Dashboard", chapter: "02", icon: Home, pill: "bg-sky" },
  { id: "skills", label: "Skill Tracker", chapter: "03", icon: Award, pill: "bg-mint" },
  { id: "leetcode", label: "LeetCode Tracker", chapter: "04", icon: Code2, pill: "bg-yellow" },
  { id: "academy", label: "AI Learning Academy", chapter: "05", icon: BookOpen, pill: "bg-mint" },
  { id: "agentic", label: "Agentic AI Specialization", chapter: "06", icon: Bot, pill: "bg-sky" },
  { id: "nqt", label: "TCS NQT Preparation", chapter: "07", icon: ClipboardCheck, pill: "bg-coral" },
  { id: "projects", label: "Project Studio", chapter: "08", icon: FolderGit2, pill: "bg-yellow" },
  { id: "planner", label: "Daily Planner", chapter: "09", icon: CalendarCheck2, pill: "bg-sky" },
  { id: "progress", label: "Progress and Analytics", chapter: "10", icon: BarChart3, pill: "bg-pink" },
  { id: "notes", label: "Notes and Revision", chapter: "11", icon: NotebookPen, pill: "bg-yellow" },
  { id: "mentor", label: "AI Mentor", chapter: "12", icon: Sparkles, pill: "bg-pink" },
];

interface AppShellProps {
  active: AppSection;
  onNavigate: (section: AppSection) => void;
  children: React.ReactNode;
}

export function AppShell({ active, onNavigate, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { db, status } = useCompanion();

  const activeNav = NAV_ITEMS.find((n) => n.id === active) ?? NAV_ITEMS[0];

  const handleSelect = (id: AppSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-charcoal bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => handleSelect("dashboard")}
          className="flex items-center gap-2 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-charcoal bg-yellow shadow-[2px_2px_0_0_#242027]">
            <Clapperboard className="h-4 w-4 text-charcoal" />
          </span>
          <div>
            <span className="block font-display text-sm font-bold italic leading-none text-charcoal">
              2027 AI Companion
            </span>
            <span className="font-hand text-xs text-deep-green">{activeNav.label}</span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="planner-btn bg-cream p-2"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-charcoal/40 lg:hidden"
        />
      )}

      {/* Sidebar Journal Index */}
      <aside
        aria-label="Primary navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r-2 border-charcoal bg-paper transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Planner Brand Header */}
        <div className="border-b-2 border-charcoal bg-cream px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleSelect("dashboard")}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-charcoal bg-yellow shadow-[2px_3px_0_0_#242027]">
                <Clapperboard className="h-5 w-5 text-charcoal" />
              </div>
              <div>
                <p className="font-hand text-xs text-deep-green">Lights · Learn · 2027</p>
                <p className="font-display text-base font-bold italic leading-tight text-charcoal">
                  AI Career Companion
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1 hover:bg-charcoal/10 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-3 rounded-lg border border-charcoal/25 bg-paper px-3 py-2 text-xs text-ink-secondary">
            <p className="font-medium text-charcoal truncate">
              {db?.profile.name || "Learner"} · Scene 2027
            </p>
            <p className="mt-0.5 tabular-nums text-ink-muted">
              Daily split: {db?.profile.aiDailyMinutes ?? 90}m AI + {db?.profile.nqtDailyMinutes ?? 30}m NQT
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === active;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left text-sm transition-colors duration-150",
                      isActive
                        ? "border-charcoal bg-yellow-soft font-medium text-charcoal shadow-[2px_2px_0_0_#242027]"
                        : "border-transparent text-ink-secondary hover:border-charcoal/30 hover:bg-cream"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-charcoal/70",
                        isActive ? item.pill : "bg-cream"
                      )}
                    >
                      <Icon className="h-4 w-4 text-charcoal" />
                    </span>
                    <span className="flex-1 truncate">{item.label}</span>
                    <span className="font-mono-code text-[11px] text-ink-muted tabular-nums">
                      {item.chapter}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Honest Storage & AI Status Footer + Settings Shortcut */}
        <div className="border-t-2 border-dashed border-charcoal/25 bg-cream/60 px-4 py-3 text-xs space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-muted">Storage</span>
            <span className="rounded-md border border-charcoal/40 bg-paper px-2 py-0.5 font-medium text-charcoal">
              {status?.supabaseConfigured ? "Supabase" : "Local JSON"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-muted">AI Mentor</span>
            <span
              className={cn(
                "rounded-md border border-charcoal/40 px-2 py-0.5 font-medium text-charcoal",
                status?.llmConfigured ? "bg-mint-soft" : "bg-yellow-soft"
              )}
            >
              {status?.llmConfigured ? status.llmProvider : "Setup needed"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleSelect("settings")}
            aria-current={active === "settings" ? "page" : undefined}
            className={cn(
              "mt-1 flex w-full items-center justify-center gap-2 rounded-lg border px-2.5 py-1.5 font-medium transition-colors",
              active === "settings"
                ? "border-charcoal bg-yellow-soft text-charcoal"
                : "border-charcoal/25 bg-paper text-ink-secondary hover:bg-cream"
            )}
          >
            <Settings className="h-3.5 w-3.5" /> Settings & Setup
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div key={active} className="page-enter">
            {children}
          </div>
        </main>
        <footer className="mt-auto border-t border-dashed border-charcoal/20 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1 font-hand text-sm text-ink-muted sm:flex-row">
            <span>2027 ai career companion · personal learning journal</span>
            <span>chapter {activeNav.chapter} · {activeNav.label.toLowerCase()}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
