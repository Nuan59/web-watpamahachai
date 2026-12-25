"use client";
import { useEffect, useState } from "react";

const SIZES = [["", "ก", "ตัวอักษรปกติ"], ["l", "ก+", "ตัวอักษรใหญ่"], ["xl", "ก++", "ตัวอักษรใหญ่มาก"]] as const;
export const TEXT_KEY = "wpm-text";
/** Runs before the page paints so the chosen size never flickers (put in <head>). */
export const textSizeScript = `try{var t=localStorage.getItem("${TEXT_KEY}");if(t)document.documentElement.dataset.text=t}catch(e){}`;

/** Three buttons that make all text bigger. Remembered on this device. */
export function TextSize() {
  const [cur, setCur] = useState("");
  useEffect(() => setCur(document.documentElement.dataset.text ?? ""), []);
  const pick = (v: string) => {
    setCur(v);
    if (v) document.documentElement.dataset.text = v; else delete document.documentElement.dataset.text;
    try { if (v) localStorage.setItem(TEXT_KEY, v); else localStorage.removeItem(TEXT_KEY); } catch {}
  };
  return (
    <div role="group" aria-label="ขนาดตัวอักษร" className="flex items-center gap-1">
      <span className="hidden text-xs sm:inline">ตัวอักษร</span>
      {SIZES.map(([v, l, label]) => (
        <button key={v} type="button" onClick={() => pick(v)} aria-pressed={cur === v} aria-label={label} title={label}
          className="min-h-8 min-w-9 cursor-pointer rounded border border-white/40 px-1.5 text-sm font-semibold hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-brown-dark">{l}</button>
      ))}
    </div>
  );
}
