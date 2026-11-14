import React from "react";
import uiCopy from "@/data/ui-copy.vi.json";

export function Footer(): React.JSX.Element {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 px-4 py-6 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p>{uiCopy.footer.copyright}</p>
        <p className="text-slate-400">{uiCopy.footer.accessibilityNotice}</p>
      </div>
    </footer>
  );
}
