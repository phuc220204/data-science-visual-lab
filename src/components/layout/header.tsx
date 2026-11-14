import React from "react";
import uiCopy from "@/data/ui-copy.vi.json";
import { CheckCircle2, Award, BookOpen, Layers, Terminal } from "lucide-react";

export function Header(): React.JSX.Element {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-cyan-500/30 bg-slate-900 text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)] shrink-0">
            <Terminal className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-mono text-sm sm:text-base font-bold tracking-tight text-slate-100 truncate">
                {uiCopy.app.name}
              </span>
              <span className="hidden sm:inline-block rounded border border-slate-700 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                {uiCopy.app.version}
              </span>
            </div>
            <p className="hidden md:block text-xs text-slate-400 truncate">
              {uiCopy.app.tagline}
            </p>
          </div>
        </div>

        {/* HUD Statistics */}
        <div
          role="region"
          aria-label="Chỉ số tiến độ học tập"
          className="flex items-center gap-1.5 sm:gap-3 shrink-0"
        >
          {/* Đã vững */}
          <div className="flex items-center gap-1 sm:gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2 sm:px-2.5 py-1 text-xs">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
            <div className="flex flex-col leading-none">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400">
                {uiCopy.hud.masteryLabel}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-100">
                {uiCopy.hud.masteryValue}
              </span>
            </div>
          </div>

          {/* Cốt lõi */}
          <div className="flex items-center gap-1 sm:gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2 sm:px-2.5 py-1 text-xs">
            <Award className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <div className="flex flex-col leading-none">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400">
                {uiCopy.hud.coreLabel}
              </span>
              <span className="font-mono text-xs font-semibold text-amber-400">
                {uiCopy.hud.coreValue}
              </span>
            </div>
          </div>

          {/* Đã phát hành */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs">
            <BookOpen className="h-3.5 w-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
            <div className="flex flex-col leading-none">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                {uiCopy.hud.publishedLabel}
              </span>
              <span className="font-mono text-xs font-semibold text-cyan-400">
                {uiCopy.hud.publishedValue}
              </span>
            </div>
          </div>

          {/* Đang học */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs">
            <Layers className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <div className="flex flex-col leading-none">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                {uiCopy.hud.studyingLabel}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-300">
                {uiCopy.hud.studyingValue}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
