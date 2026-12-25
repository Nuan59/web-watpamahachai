import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "./db";
import { BOT_CHECK_MESSAGE, importOldAudio, OLD_SERIES, parseOldAudioPage, zipLinks } from "./old-audio";

const U = "https://watpamahachai.org/wp-content/uploads/2021/04";
const page = (n: number) => `<html><nav>menu</nav><div id="content">
  <h2>รายการ ชุดที่ ๑</h2>
  <p>ดาวน์โหลดไฟล์ทั้งหมด<a href="${U}/set-${n}.zip">zip</a></p>
  <h5>ตอน ๐๐๑ &amp; กายทุจริต</h5><audio class="wp-audio-shortcode" preload="none" controls="controls"><source type="audio/mpeg" src="${U}/${n}-001.mp3?_=1" /><source type="audio/mpeg" src="${U}/${n}-001.mp3?_=1" /></audio>
  <h5>ตอน ๐๐๒</h5><audio><source type="audio/mpeg" src="${U}/${n}-002.mp3?_=2" /></audio>
  <audio><source src="${U}/${n}-%E0%B8%95%E0%B8%AD%E0%B8%99-003.mp3" /></audio>
  <audio><source src="https://evil.test/x.mp3" /></audio>
  </div><div class="elementor-location-footer"><audio><source src="${U}/footer.mp3" /></audio></div></html>`;

describe("parseOldAudioPage", () => {
  it("reads talks in order with titles, drops ?_= and outside or footer files, finds the ZIP", () => {
    const p = parseOldAudioPage(page(1));
    expect(p.tracks.map((t) => t.title)).toEqual(["ตอน ๐๐๑ & กายทุจริต", "ตอน ๐๐๒", "1 ตอน 003"]);
    expect(p.tracks[0].url).toBe(`${U}/1-001.mp3`);
    expect(p.zips).toEqual([`${U}/set-1.zip`]);
  });
  it("splits a multi-line download field into links", () => {
    expect(zipLinks("https://a.test/1.zip\n\nnot a link\r\nhttps://a.test/2.zip")).toEqual(["https://a.test/1.zip", "https://a.test/2.zip"]);
  });
});

describe("importOldAudio", () => {
  beforeEach(async () => {
    await prisma.audioTrack.deleteMany();
    await prisma.audioSeries.deleteMany();
  });
  it("creates and publishes the seven series, and running it again adds nothing", async () => {
    let calls = 0;
    const fake = async () => page(++calls);
    const r1 = await importOldAudio(fake, 0);
    expect(r1).toHaveLength(OLD_SERIES.length);
    expect(r1.every((x) => x.added === 3 && !x.error)).toBe(true);
    const s = await prisma.audioSeries.findUniqueOrThrow({ where: { slug: "ธรรมกำไรชีวิต" }, include: { tracks: { orderBy: { sort: "asc" } } } });
    expect(s).toMatchObject({ published: true, speaker: "พระอาจารย์มหาประกอบ ธมฺมชีโว" });
    expect(s.tracks.map((t) => t.sort)).toEqual([1, 2, 3]);
    calls = 0;
    const r2 = await importOldAudio(fake, 0);
    expect(r2.every((x) => x.added === 0 && x.total === 3)).toBe(true);
    expect(await prisma.audioTrack.count()).toBe(3 * OLD_SERIES.length);
  });
  it("keeps a series a person already set up (draft from the seed) and just publishes and fills it", async () => {
    await prisma.audioSeries.create({ data: { slug: "คติธรรม", title: "คติธรรม (แก้แล้ว)", speaker: "หลวงพ่อ", published: false, sort: 9 } });
    await importOldAudio(async () => page(1), 0);
    const s = await prisma.audioSeries.findUniqueOrThrow({ where: { slug: "คติธรรม" }, include: { tracks: true } });
    expect(s).toMatchObject({ title: "คติธรรม (แก้แล้ว)", speaker: "หลวงพ่อ", published: true });
    expect(s.tracks).toHaveLength(3);
    expect(s.tracks[0].speaker).toBe("หลวงพ่อ");
  });
  it("retries the old site's bot check, then says to wait instead of 'no audio'", async () => {
    const bot = "<html><body>One moment, please... Please wait while your request is being verified...</body></html>";
    let n = 0;
    const r = await importOldAudio(async () => (++n <= 2 ? bot : page(n)), 0);
    expect(r[0]).toMatchObject({ added: 3 });
    const r2 = await importOldAudio(async () => bot, 0);
    expect(r2.every((x) => x.error === BOT_CHECK_MESSAGE)).toBe(true);
  });
  it("reports a page that cannot be read and goes on with the rest", async () => {
    let n = 0;
    const r = await importOldAudio(async () => { if (++n === 1) throw new Error("timeout"); return page(n); }, 0);
    expect(r[0]).toMatchObject({ added: 0, error: "timeout" });
    expect(r.slice(1).every((x) => x.added === 3)).toBe(true);
  });
});
