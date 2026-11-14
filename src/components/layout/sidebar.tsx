"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import uiCopy from "@/data/ui-copy.vi.json";
import { Map, RotateCcw, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Điều hướng chính"
      className="hidden w-60 shrink-0 flex-col border-r border-slate-800 bg-slate-950 p-4 md:flex"
    >
      <nav className="flex flex-1 flex-col gap-1.5" aria-label="Menu chức năng">
        {/* Dashboard Link - Active */}
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={cn(
            "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            pathname === "/"
              ? "border border-cyan-500/30 bg-slate-900 text-cyan-400"
              : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-200"
          )}
        >
          <Map className="h-5 w-5 shrink-0 text-cyan-400" aria-hidden="true" />
          <span>{uiCopy.nav.dashboard}</span>
        </Link>

        {/* Review - Upcoming (non-interactive to avoid 404) */}
        <div
          aria-disabled="true"
          className="flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-500 cursor-not-allowed select-none"
        >
          <div className="flex items-center gap-3">
            <RotateCcw className="h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
            <span>{uiCopy.nav.review}</span>
          </div>
          <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            {uiCopy.nav.upcomingBadge}
          </span>
        </div>

        {/* Settings - Upcoming (non-interactive to avoid 404) */}
        <div
          aria-disabled="true"
          className="flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-500 cursor-not-allowed select-none"
        >
          <div className="flex items-center gap-3">
            <Settings className="h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
            <span>{uiCopy.nav.settings}</span>
          </div>
          <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            {uiCopy.nav.upcomingBadge}
          </span>
        </div>
      </nav>

      {/* Footer Info inside Sidebar */}
      <div className="mt-auto border-t border-slate-800/80 pt-4 text-xs text-slate-500">
        <div className="flex items-center gap-1.5 text-slate-400">
          <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
          <span>{uiCopy.freshLaunch.statusTitle}</span>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
          {uiCopy.freshLaunch.statusBody}
        </p>
      </div>
    </aside>
  );
}
