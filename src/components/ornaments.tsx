// Thin line ornaments in the logo's brown: lotus, scroll curls, Dharma wheel, corner flourishes.
// All decorative (aria-hidden) and drawn with currentColor so their tone follows the text colour.

export function Lotus({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21C13 17 13 9 16 3c3 6 3 14 0 18z" />
      <path d="M16 21c-4-1-7-6-7-12 3 2 6 6 7 12z" />
      <path d="M16 21c4-1 7-6 7-12-3 2-6 6-7 12z" />
      <path d="M16 21c-5 0-10-3-12-8 4 0 9 3 12 8z" />
      <path d="M16 21c5 0 10-3 12-8-4 0-9 3-12 8z" />
      <path d="M8 22.5h16" />
    </svg>
  );
}

/** Scroll curl that ends a line (drawn pointing right; flip for the left side). */
function Curl({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 60 16" aria-hidden className={`h-4 w-14 sm:w-20 ${flip ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
      <path d="M0 8h34c7 0 11-4 9-6.5-1.6-2-5 .2-3.6 2.4 1 1.4 3.2.6 3-1" />
      <path d="M34 8c6 0 9 3 8 5.5-.8 1.8-3.6 1.2-3.2-.6" />
      <circle cx="52" cy="8" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="57" cy="8" r=".8" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Lotus between two scroll curls — goes under section titles. */
export function LotusDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-1.5 text-brown/55 ${className}`}>
      <Curl flip />
      <Lotus className="h-6 w-8 text-brown/75" />
      <Curl />
    </div>
  );
}

/** Eight-spoked Dharma wheel in line, used large and faint behind headers. */
export function DharmaWheel({ className = "" }: { className?: string }) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  const r = (n: number) => Math.round(n * 100) / 100; // same numbers on server and client
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.2">
      <circle cx="100" cy="100" r="92" />
      <circle cx="100" cy="100" r="84" strokeDasharray="2 5" />
      <circle cx="100" cy="100" r="76" />
      <circle cx="100" cy="100" r="18" />
      <circle cx="100" cy="100" r="7" />
      {spokes.map((a, i) => {
        const c = Math.cos(a), s = Math.sin(a), n = 7 * Math.cos(a + Math.PI / 2), m = 7 * Math.sin(a + Math.PI / 2);
        const [x1, y1, x2, y2, xm, ym] = [100 + 18 * c, 100 + 18 * s, 100 + 76 * c, 100 + 76 * s, 100 + 50 * c, 100 + 50 * s].map(r);
        return (
          <g key={i}>
            <path d={`M${x1} ${y1} Q${r(xm + n)} ${r(ym + m)} ${x2} ${y2} Q${r(xm - n)} ${r(ym - m)} ${x1} ${y1}`} />
            <circle cx={r(100 + 92 * c)} cy={r(100 + 92 * s)} r="5" />
          </g>
        );
      })}
    </svg>
  );
}

/** Corner flourish for framed boxes. Put inside a `relative` box; pos picks the corner. */
export function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const place = { tl: "left-1.5 top-1.5", tr: "right-1.5 top-1.5 -scale-x-100", bl: "bottom-1.5 left-1.5 -scale-y-100", br: "bottom-1.5 right-1.5 -scale-100" }[pos];
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={`pointer-events-none absolute h-8 w-8 text-brown/45 ${place}`} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
      <path d="M2 34V10c0-4.5 3.5-8 8-8h24" />
      <path d="M9 9c6 0 9 4 6.5 6.5-2 2-5 0-3.6-2 .8-1.2 2.6-.8 2.4.6" />
      <circle cx="2" cy="38" r="1" fill="currentColor" stroke="none" />
      <circle cx="38" cy="2" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export const Corners = () => (<><Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" /></>);
