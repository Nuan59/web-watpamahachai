"use client";
import { useLayoutEffect, useRef } from "react";

/**
 * Shows the full menu only when it fits on one line. With big text (the size slider) or a narrow
 * window the row would overflow, so the header switches to the ☰ menu (data-compact="1").
 */
/** Same check, run inline right after the header while the page is still loading, so there is no flash. */
export const headerFitScript = `(function(){var r=document.querySelector("[data-header-fit]");if(!r)return;r.dataset.compact="0";r.dataset.compact=r.scrollWidth>r.clientWidth+1?"1":"0"})()`;

export function HeaderFit({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = ref.current;
    if (!row) return;
    const fit = () => {
      row.dataset.compact = "0"; // show the full menu, measure, then decide in the same frame
      row.dataset.compact = row.scrollWidth > row.clientWidth + 1 ? "1" : "0";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(row);
    window.addEventListener("wpm-text-scale", fit);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => { ro.disconnect(); window.removeEventListener("wpm-text-scale", fit); };
  }, []);
  return <div ref={ref} data-header-fit="" suppressHydrationWarning className={className}>{children}</div>;
}
