// Imports the old website's Dhamma audio through the back office and plays one talk.
// Needs a running server with the seeded DB and access to watpamahachai.org.
// BASE=http://localhost:3030 node e2e/old-audio.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE ?? "http://localhost:3030";
const PW = process.env.SEED_PASSWORD ?? "mahachai1234";
let fails = 0;
const ok = (n, c, x = "") => { console.log(`${c ? "✓" : "✗"} ${n}${x ? ` — ${x}` : ""}`); if (!c) fails++; };

const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto(`${BASE}/admin/login`);
await p.fill('input[name="email"]', "owner@watpamahachai.test");
await p.fill('input[name="password"]', PW);
await Promise.all([p.waitForURL((u) => !u.pathname.endsWith("/login")), p.click('button[type="submit"]')]);
await p.goto(`${BASE}/admin/dhamma`);
await p.click('button:has-text("นำเข้าเสียงธรรมจากเว็บเดิม")');
await p.waitForURL(/[?&](ok|error)=/, { timeout: 180000 });
const msg = await p.locator('main [role="status"], main [role="alert"]').first().textContent();
ok("import reports 202 talks from 7 series", msg.includes("202") && msg.includes("7 ชุด"), msg);
await p.goto(`${BASE}/admin/dhamma`);
await p.click('button:has-text("นำเข้าเสียงธรรมจากเว็บเดิม")');
await p.waitForURL(/[?&](ok|error)=/, { timeout: 180000 });
ok("second import adds nothing", (await p.locator('main [role="status"]').first().textContent()).includes("ไม่มีตอนใหม่"));

const v = await b.newPage({ viewport: { width: 390, height: 844 } });
await v.goto(`${BASE}/dhamma`);
ok("public เสียงธรรม page lists the 7 series", (await v.locator('a[href^="/dhamma/"]').count()) >= 7);
await v.goto(`${BASE}/dhamma/${encodeURIComponent("ธรรมกำไรชีวิต")}`);
ok("series page shows its 12 talks", (await v.locator("ol > li").count()) === 12);
ok("series page has a download-all button", (await v.locator('a:has-text("ดาวน์โหลดทั้งชุด")').count()) === 1);
await v.click('button[aria-label="เล่นเสียงธรรม"]');
const played = await v.waitForFunction(() => (document.querySelector("audio")?.currentTime ?? 0) > 1, null, { timeout: 30000 }).then(() => true, () => false);
ok("a talk from the old site actually plays", played);
await v.click('button:has-text("ตอนถัดไป")');
ok("next talk button moves on", (await v.locator("text=ตอนที่ 2 จาก 12").count()) === 1);
await v.goto(`${BASE}/`);
for (let k = 0; k < 3; k++) await v.locator('button[aria-label="ตัวอักษรใหญ่ขึ้น"]').first().click();
const fs = await v.evaluate(() => getComputedStyle(document.documentElement).fontSize);
await v.reload();
const fs2 = await v.evaluate(() => getComputedStyle(document.documentElement).fontSize);
ok("text size slider makes text bigger and is remembered after reload", fs === "23.4px" && fs2 === "23.4px", `${fs} → ${fs2}`);
await v.click('button[aria-controls="mobile-menu"]');
const menuSlider = await v.locator('#mobile-menu input[type="range"]').inputValue();
ok("the menu's slider shows the same size", menuSlider === "130", menuSlider);
await v.locator('#mobile-menu input[type="range"]').fill("100");
ok("setting the menu slider back to normal resets the page", (await v.evaluate(() => getComputedStyle(document.documentElement).fontSize)) === "18px");
await v.screenshot({ path: "e2e/out/home-xl-390.png" });
await b.close();
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
