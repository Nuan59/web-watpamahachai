// Reads the Dhamma audio pages of the temple's old WordPress site (watpamahachai.org) so their talks
// can be listed here without copying the files: each talk links to the old site's MP3.
import { prisma } from "./db";

export const OLD_SITE = "https://watpamahachai.org";

/** One old page per series, in menu order. Slugs match the series the seed creates. */
export const OLD_SERIES = [
  { path: "/ธรรมกำไรชีวิต/", slug: "ธรรมกำไรชีวิต", title: "ธรรมกำไรชีวิต" },
  { path: "/ธรรมีกถาเย็น/", slug: "ธรรมีกถาเย็น", title: "ธรรมีกถาเย็น" },
  { path: "/พระไตรปิฏก/", slug: "พระไตรปิฎก", title: "พระไตรปิฎก" },
  { path: "/พระอุบาลี-คุณูปมาจารย์/", slug: "เทศนาพระอุบาลีคุณูปมาจารย์-สิริจนฺโท", title: "เทศนาพระอุบาลีคุณูปมาจารย์ สิริจนฺโท" },
  { path: "/ประวัติพระอาจารย์มั่น/", slug: "ประวัติพระอาจารย์มั่น", title: "ประวัติพระอาจารย์มั่น" },
  { path: "/ปฏิปทาพระธุดงกรรมฐานสา/", slug: "ปฏิปทาพระธุดงคกรรมฐาน", title: "ปฏิปทาพระธุดงคกรรมฐาน" },
  { path: "/คติธรรม-2/", slug: "คติธรรม", title: "คติธรรม" },
];
export const SPEAKER = "พระอาจารย์มหาประกอบ ธมฺมชีโว";

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#039": "'", "#8211": "–", "#8217": "’", "#8220": "“", "#8221": "”", nbsp: " " };
const text = (h: string) =>
  h.replace(/<[^>]+>/g, " ").replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? (e.startsWith("#") ? String.fromCodePoint(Number(e.slice(1))) : m)).replace(/\s+/g, " ").trim();

/** Only files on the old site itself, cleaned of WordPress' ?_=1 suffix. */
function oldUrl(u: string): string | null {
  const clean = u.replace(/&amp;/g, "&").replace(/\?_=\d+$/, "");
  return clean.startsWith(`${OLD_SITE}/wp-content/uploads/`) ? clean : null;
}

export type OldPage = { tracks: { title: string; url: string }[]; zips: string[] };

/** Talks (heading + <audio>) and "download all" ZIP links of one old page, in page order. */
export function parseOldAudioPage(html: string): OldPage {
  const start = html.indexOf('id="content"');
  let body = start >= 0 ? html.slice(start) : html;
  const end = body.indexOf("elementor-location-footer");
  if (end > 0) body = body.slice(0, end);
  const tracks: OldPage["tracks"] = [];
  const seen = new Set<string>();
  for (const m of body.matchAll(/(?:<h5[^>]*>([\s\S]*?)<\/h5>\s*)?<audio[^>]*>\s*<source[^>]*src="([^"]+?\.(?:mp3|m4a)(?:\?_=\d+)?)"/g)) {
    const url = oldUrl(m[2]);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const name = decodeURIComponent(url.split("/").pop()!).replace(/\.\w+$/, "").replace(/-/g, " ");
    tracks.push({ title: (m[1] && text(m[1])) || name, url });
  }
  const zips = [...new Set([...body.matchAll(/href="([^"]+?\.zip)"/g)].map((m) => oldUrl(m[1])).filter((u): u is string => !!u))];
  return { tracks, zips };
}

export type ImportReport = { series: string; added: number; total: number; error?: string }[];

/**
 * Creates or updates the seven series and adds every talk not already there (matched by its link).
 * Safe to run again: existing talks and anything edited by hand are left as they are.
 */
export async function importOldAudio(fetchPage: (url: string) => Promise<string> = defaultFetch, pauseMs = 1500): Promise<ImportReport> {
  const report: ImportReport = [];
  for (const [n, def] of OLD_SERIES.entries()) {
    if (n > 0 && pauseMs) await sleep(pauseMs); // go easy on the old site, it blocks bursts
    let page: OldPage;
    try {
      page = parseOldAudioPage(await fetchWithRetry(fetchPage, OLD_SITE + encodeURI(def.path), pauseMs));
    } catch (e) {
      report.push({ series: def.title, added: 0, total: 0, error: (e as Error).message });
      continue;
    }
    if (!page.tracks.length) { report.push({ series: def.title, added: 0, total: 0, error: "ไม่พบไฟล์เสียงในหน้าเดิม" }); continue; }
    const s = await prisma.audioSeries.upsert({
      where: { slug: def.slug },
      create: { slug: def.slug, title: def.title, speaker: SPEAKER, sort: n, published: true, zipUrl: page.zips.join("\n") },
      update: { published: true },
    });
    if (!s.zipUrl && page.zips.length) await prisma.audioSeries.update({ where: { id: s.id }, data: { zipUrl: page.zips.join("\n") } });
    const have = new Set((await prisma.audioTrack.findMany({ where: { seriesId: s.id }, select: { url: true } })).map((t) => t.url));
    const fresh = page.tracks.map((t, i) => ({ ...t, sort: i + 1 })).filter((t) => !have.has(t.url));
    if (fresh.length)
      await prisma.audioTrack.createMany({
        data: fresh.map((t) => ({ seriesId: s.id, title: t.title, url: t.url, speaker: s.speaker || SPEAKER, category: s.title, sort: t.sort })),
      });
    report.push({ series: s.title, added: fresh.length, total: have.size + fresh.length });
  }
  return report;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The old site's bot check ("One moment, please…") instead of the page. */
export const isBotCheck = (html: string) => /Please wait while your request is being verified|One moment, please\.\.\./.test(html) && !/wp-audio-shortcode/.test(html);
export const BOT_CHECK_MESSAGE = "เว็บเดิมขอให้รอสักครู่ ลองกดอีกครั้งในอีก ๒–๓ นาที";

async function fetchWithRetry(fetchPage: (url: string) => Promise<string>, url: string, pauseMs: number) {
  for (let attempt = 0; ; attempt++) {
    const html = await fetchPage(url);
    if (!isBotCheck(html)) return html;
    if (attempt >= 2) throw new Error(BOT_CHECK_MESSAGE);
    await sleep(pauseMs * 4);
  }
}

async function defaultFetch(url: string) {
  const r = await fetch(url, { headers: { "user-agent": "watpamahachai-site-import" }, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`เปิดหน้าเดิมไม่ได้ (${r.status})`);
  return r.text();
}

/** Lines of a series' "download all" field → links (one ZIP may be split in parts). */
export const zipLinks = (field: string) => field.split(/\r?\n/).map((s) => s.trim()).filter((s) => /^https:\/\//.test(s));
