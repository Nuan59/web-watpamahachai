import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import "../globals.css";
import { SITE_URL } from "@/lib/site";
import { siteNav } from "@/lib/nav";
import { navData } from "@/lib/site-data";
import { DesktopNav, MobileNav } from "@/components/site-nav";
import { HeaderFit, headerFitScript } from "@/components/header-fit";
import { FacebookIcon, YoutubeIcon } from "@/components/icons";
import { TextSize, textSizeScript } from "@/components/text-size";

// Content changes from the back office show up on the next page load.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "วัดป่ามหาไชย — สำนักปฏิบัติธรรมประจำจังหวัดสมุทรสาคร", template: "%s · วัดป่ามหาไชย" },
  description: "วัดป่ามหาไชย สำนักปฏิบัติธรรมประจำจังหวัดสมุทรสาคร (ธรรมยุต) แห่งที่ ๑ ศึกษาธรรม ปฏิบัติธรรม เผยแพร่ธรรม ตารางกิจกรรม เสียงธรรม และการเดินทาง",
  icons: { icon: "/logo.webp", apple: "/apple-icon.png" },
  openGraph: { type: "website", locale: "th_TH", siteName: "วัดป่ามหาไชย", images: ["/og.jpg"] },
};

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const data = await navData();
  const s = data.settings;
  const nav = siteNav(data);
  const tel = s.phone.replace(/\D/g, "");
  return (
    <html lang="th" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: textSizeScript }} /></head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="skip-link">ข้ามไปที่เนื้อหา</a>
        <div className="bg-brown-dark text-white/90">
          <div className="wrap flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1 text-xs sm:text-sm">
            <p className="hidden truncate md:block">{s.tagline}</p>
            <TextSize />
            <div className="flex shrink-0 items-center gap-1">
              <a href={`tel:${tel}`} className="hidden px-2 py-1 hover:text-white sm:inline">โทร {s.phone}</a>
              <a href={s.facebook} target="_blank" rel="noopener" aria-label="Facebook ของวัด" className="grid h-8 w-8 place-items-center rounded hover:bg-white/10"><FacebookIcon /></a>
              {s.youtube && <a href={s.youtube} target="_blank" rel="noopener" aria-label="YouTube ของวัด" className="grid h-8 w-8 place-items-center rounded hover:bg-white/10"><YoutubeIcon /></a>}
            </div>
          </div>
        </div>
        <header className="sticky top-0 z-30 border-b-[3px] border-double border-brown/40 bg-paper/95 backdrop-blur-sm">
          <HeaderFit className="wrap flex items-center gap-4 py-2">
            <Link href="/" className="flex items-center gap-2.5">
              <Image src="/logo.webp" alt="" width={44} height={44} className="rounded-full bg-white" priority />
              <span className="font-display text-lg font-semibold leading-tight text-brown-dark">{s.templeName}</span>
            </Link>
            <nav aria-label="เมนูหลัก" className="ml-auto">
              <DesktopNav items={nav} />
            </nav>
            <div className="nav-mobile-btn ml-auto">
              <MobileNav items={nav} phone={s.phone} facebook={s.facebook} address={s.address} textSize={<TextSize tone="light" />} />
            </div>
          </HeaderFit>
        </header>
        <script dangerouslySetInnerHTML={{ __html: headerFitScript }} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
        <footer className="band-kruay pattern-soft mt-24 border-t-4 border-double border-brown bg-cream">
          <div className="wrap grid gap-10 py-12 text-sm sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <Image src="/logo.webp" alt="" width={56} height={56} className="rounded-full bg-white" />
                <p className="font-display text-xl font-semibold text-brown-dark">{s.templeName}</p>
              </div>
              <p className="mt-3 max-w-xs text-muted">{s.tagline}</p>
              <p className="mt-2 font-display text-brown-dark">“{s.motto}”</p>
            </div>
            <div>
              <h2 className="mb-3 font-sans text-sm font-semibold text-grey">ติดต่อวัด</h2>
              <p className="text-muted">{s.address}</p>
              <p className="mt-2"><a className="hover:text-brown" href={`tel:${tel}`}>โทร {s.phone}</a></p>
              <p><a className="break-all hover:text-brown" href={`mailto:${s.email}`}>{s.email}</a></p>
              {s.lineId && <p>LINE: {s.lineId}</p>}
            </div>
            <div>
              <h2 className="mb-3 font-sans text-sm font-semibold text-grey">เมนู</h2>
              <ul className="space-y-1.5">
                {nav.slice(1).map((i) => <li key={i.href}><Link className="text-muted hover:text-brown" href={i.href}>{i.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <h2 className="mb-3 font-sans text-sm font-semibold text-grey">ช่องทางอื่น</h2>
              <ul className="space-y-1.5">
                <li><a className="text-muted hover:text-brown" href={s.facebook} target="_blank" rel="noopener">Facebook เพจวัดป่ามหาไชย</a></li>
                {s.youtube && <li><a className="text-muted hover:text-brown" href={s.youtube} target="_blank" rel="noopener">YouTube ช่องวัดป่ามหาไชย</a></li>}
                <li><a className="text-muted hover:text-brown" href={s.libraryUrl} target="_blank" rel="noopener">ห้องสมุดธรรมะออนไลน์</a></li>
                <li><Link className="text-muted hover:text-brown" href="/news">ข่าวสารของวัด</Link></li>
                <li><Link className="text-muted hover:text-brown" href="/gallery">คลังภาพกิจกรรม</Link></li>
              </ul>
            </div>
          </div>
          <div className="wrap flex flex-wrap justify-between gap-2 border-t border-line py-5 text-xs text-grey">
            <span>© {s.templeName}</span>
            <Link href="/admin" className="hover:text-brown">สำหรับเจ้าหน้าที่</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
