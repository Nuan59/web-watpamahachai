"use client";
import { useEffect, useRef, useState } from "react";

export type Track = { id: string; title: string; speaker: string; category: string; src: string; download?: string | null };

const fmt = (s: number) => (isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/**
 * Plays the list one after another, like a radio. Made for older listeners: one big play button,
 * buttons that say what they do, large rows, and the list open by default on series pages.
 */
export function AudioPlayer({ tracks, compact = false, showDownloads = false }: { tracks: Track[]; compact?: boolean; showDownloads?: boolean }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [showList, setShowList] = useState(!compact);
  const [failed, setFailed] = useState(false);
  const cur = tracks[i];

  useEffect(() => {
    const a = ref.current;
    if (!a || !cur) return;
    setFailed(false); setT(0); setDur(0);
    a.src = cur.src;
    if (playing) { setLoading(true); a.play().catch(() => { setPlaying(false); setLoading(false); }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, cur?.src]);

  if (!tracks.length) return <p className="rounded-lg border border-dashed border-line bg-white/70 px-4 py-6 text-center text-muted">ยังไม่มีเสียงธรรมในขณะนี้</p>;

  const toggle = () => {
    const a = ref.current!;
    if (a.paused) { setLoading(true); a.play().then(() => setPlaying(true)).catch(() => { setFailed(true); setLoading(false); }); }
    else { a.pause(); setPlaying(false); }
  };
  const go = (n: number) => { setI((n + tracks.length) % tracks.length); setPlaying(true); };
  const skip = (sec: number) => { const a = ref.current; if (a && isFinite(a.duration)) a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + sec)); };
  const ext = (u: string) => !u.startsWith("/");

  return (
    <div className="card frame p-4 sm:p-6">
      <audio
        ref={ref}
        preload="none"
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onPlaying={() => { setLoading(false); setPlaying(true); }}
        onWaiting={() => setLoading(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => go(i + 1)}
        onError={() => { setFailed(true); setPlaying(false); setLoading(false); }}
      />
      <div className="flex items-center gap-4">
        <button type="button" onClick={toggle} aria-label={playing ? "หยุดชั่วคราว" : "เล่นเสียงธรรม"} className="grid h-16 w-16 shrink-0 cursor-pointer place-items-center rounded-full bg-brown text-2xl text-white shadow-md hover:bg-brown-dark focus-visible:ring-4 focus-visible:ring-brown/30 sm:h-20 sm:w-20 sm:text-3xl">
          {loading ? <span className="h-6 w-6 animate-spin rounded-full border-4 border-white/40 border-t-white" aria-hidden /> : playing ? "❚❚" : "▶"}
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{playing ? "กำลังเล่น" : "พร้อมเล่น"} · ตอนที่ {i + 1} จาก {tracks.length}</p>
          <p className="text-lg font-semibold leading-snug sm:text-xl">{cur.title}</p>
          {(cur.speaker || cur.category) && <p className="text-sm text-muted">{cur.speaker || cur.category}</p>}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm text-muted num">
        <span className="w-12 text-right">{fmt(t)}</span>
        <input aria-label="เลื่อนตำแหน่งที่ฟัง" type="range" min={0} max={dur || 0} step={1} value={t} onChange={(e) => { if (ref.current) ref.current.currentTime = +e.target.value; }} className="h-2 flex-1 cursor-pointer accent-[#744a24]" />
        <span className="w-12">{fmt(dur)}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" onClick={() => go(i - 1)} className="btn btn-sm">⏮ ตอนก่อน</button>
        <button type="button" onClick={() => skip(-15)} className="btn btn-sm">↺ ย้อน ๑๕ วิ</button>
        <button type="button" onClick={() => skip(30)} className="btn btn-sm">ข้าม ๓๐ วิ ↻</button>
        <button type="button" onClick={() => go(i + 1)} className="btn btn-sm">ตอนถัดไป ⏭</button>
      </div>
      {failed && <p className="mt-3 rounded-md bg-warn-tint px-3 py-2 text-warn">เปิดไฟล์เสียงตอนนี้ไม่ได้ กด “ตอนถัดไป” เพื่อฟังตอนอื่น</p>}
      {(tracks.length > 1 || showDownloads) && (
        <>
          <button type="button" onClick={() => setShowList((v) => !v)} aria-expanded={showList} className="btn mt-4 w-full">
            {showList ? "ซ่อนรายการตอน ▴" : `ดูรายการทั้งหมด (${tracks.length} ตอน) ▾`}
          </button>
          {showList && (
            <ol className={`mt-3 divide-y divide-cream overflow-y-auto rounded-md border border-line ${showDownloads ? "" : "max-h-96"}`}>
              {tracks.map((x, n) => (
                <li key={x.id} className="flex items-center gap-2 bg-white px-1 aria-[current=true]:bg-brown-tint" aria-current={n === i ? "true" : undefined}>
                  <button type="button" onClick={() => go(n)} className="flex min-h-14 flex-1 cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-cream">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brown/40 text-sm text-brown num" aria-hidden>{n === i && playing ? "♪" : n + 1}</span>
                    <span className="min-w-0 flex-1 text-base leading-snug">{x.title}</span>
                  </button>
                  {showDownloads && x.download && (
                    <a href={x.download} aria-label={`ดาวน์โหลด ${x.title}`} className="btn btn-sm shrink-0 px-2" {...(ext(x.download) ? { target: "_blank", rel: "noopener" } : {})}>⬇<span className="hidden sm:inline"> ดาวน์โหลด</span></a>
                  )}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
