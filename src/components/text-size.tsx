"use client";
import { useEffect, useState } from "react";

// Text size as a slider: 100 = normal (18px), up to 160. Everything on the site is sized in rem,
// so changing the root font size scales the whole page. Remembered on this device.
export const TEXT_KEY = "wpm-text-scale";
const MIN = 100, MAX = 160, STEP = 10;
const BASE = 112.5; // % of the browser default (16px → 18px)
const EVENT = "wpm-text-scale";

/** Runs in <head> before the page paints, so the chosen size never flickers. Also reads the old ก/ก+/ก++ choice. */
export const textSizeScript = `try{var s=localStorage.getItem("${TEXT_KEY}");if(!s){var o=localStorage.getItem("wpm-text");s=o==="xl"?"130":o==="l"?"110":""}if(s){document.documentElement.style.fontSize=(${BASE}*Number(s)/100)+"%"}}catch(e){}`;

function apply(v: number) {
  document.documentElement.style.fontSize = v === MIN ? "" : `${(BASE * v) / 100}%`;
  try { if (v === MIN) localStorage.removeItem(TEXT_KEY); else localStorage.setItem(TEXT_KEY, String(v)); localStorage.removeItem("wpm-text"); } catch {}
  window.dispatchEvent(new CustomEvent(EVENT, { detail: v }));
}
function current() {
  const fs = document.documentElement.style.fontSize;
  return fs ? Math.round(((parseFloat(fs) / BASE) * 100) / STEP) * STEP : MIN;
}

/** tone "dark": on the brown top bar. tone "light": inside the phone menu. */
export function TextSize({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [v, setV] = useState(MIN);
  useEffect(() => {
    setV(current());
    const on = (e: Event) => setV((e as CustomEvent<number>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  const set = (n: number) => { const c = Math.max(MIN, Math.min(MAX, n)); setV(c); apply(c); };
  const light = tone === "light";
  const btn = `grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full font-semibold leading-none ${light ? "border border-line bg-white text-brown-dark hover:border-brown" : "text-white hover:bg-white/10"}`;
  return (
    <div className="flex items-center gap-1.5">
      {light && <span className="mr-1 text-sm font-semibold text-ink">ขนาดตัวอักษร</span>}
      <button type="button" onClick={() => set(v - STEP)} aria-label="ตัวอักษรเล็กลง" className={`${btn} text-xs`}>ก</button>
      <input
        type="range" min={MIN} max={MAX} step={STEP} value={v}
        onChange={(e) => set(Number(e.target.value))}
        aria-label="ขนาดตัวอักษร" aria-valuetext={v === MIN ? "ปกติ" : `ใหญ่ขึ้น ${v - MIN}%`}
        className={`h-2 cursor-pointer ${light ? "w-full min-w-32 flex-1 accent-[#744a24]" : "w-24 accent-white sm:w-32"}`}
      />
      <button type="button" onClick={() => set(v + STEP)} aria-label="ตัวอักษรใหญ่ขึ้น" className={`${btn} text-lg`}>ก</button>
    </div>
  );
}
