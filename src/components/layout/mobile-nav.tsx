"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import uiCopy from "@/data/ui-copy.vi.json";
import { Map, RotateCcw, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileNav(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Điều hướng di động"
      className="sticky bottom-0 z-40 flex h-14 w-full items-center justify-around border-t border-slate-800 bg-slate-950/95 backdrop-blur-md md:hidden"
    >
      <Link
        href="/"
        aria-current={pathname === "/" ? "page" : undefined}
        className={cn(
          "flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 px-3 text-xs font-medium transition-colors",
          pathname === "/" ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
        )}
      >
        <Map className="h-4 w-4" aria-hidden="true" />
        <span>{uiCopy.nav.dashboard}</span>
      </Link>

      <div
        aria-disabled="true"
        className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 px-3 text-xs text-slate-600 select-none cursor-not-allowed"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        <span>{uiCopy.nav.review}</span>
      </div>

      <div
        aria-disabled="true"
        className="flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 px-3 text-xs text-slate-600 select-none cursor-not-allowed"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
        <span>{uiCopy.nav.settings}</span>
      </div>
    </nav>
  );
}
