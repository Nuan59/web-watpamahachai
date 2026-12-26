"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

/** Internal links go through next/link; outside links open in a new tab. */
function L({ href, className, children, ...rest }: { href: string; className?: string; children: React.ReactNode; "aria-current"?: "page" | undefined }) {
  return /^https?:/.test(href)
    ? <a href={href} target="_blank" rel="noopener" className={className}>{children}</a>
    : <Link href={href} className={className} {...rest}>{children}</Link>;
}

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

export function DesktopNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <ul className="nav-desktop items-center gap-1 whitespace-nowrap">
      {items.map((i) => (
        <li key={i.href} className="group relative">
          <Link
            href={i.href}
            aria-current={isActive(path, i.href) ? "page" : undefined}
            className="flex min-h-11 items-center rounded-md px-2.5 text-[0.95rem] text-ink hover:text-brown-dark aria-[current=page]:font-semibold aria-[current=page]:text-brown"
          >
            {i.label}
            {i.children && <span aria-hidden className="ml-1 text-xs">▾</span>}
          </Link>
          {i.children && (
            <ul className="invisible absolute left-1/2 top-full z-40 max-h-[70vh] min-w-52 -translate-x-1/2 overflow-y-auto rounded-lg border border-line bg-white p-1.5 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              {i.children.map((c) => (
                <li key={c.href + c.label}>
                  <L href={c.href} className="block whitespace-nowrap rounded-md px-3 py-2 text-sm text-ink hover:bg-cream hover:text-brown-dark">{c.label}</L>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

const ICONS: Record<string, string> = {
  หน้าแรก: "🏠", ประวัติ: "📜", ปฏิบัติธรรม: "🪷", เสียงธรรม: "🎧", ห้องสมุด: "📚", กิจกรรม: "🗓️", ร่วมทำบุญ: "🙏", ติดต่อ: "📍",
};

/**
 * Phone menu: a panel that slides in from the right, one large row per section with an icon,
 * sub-menus that open in place, text size and a call button at the bottom.
 * Portalled to <body> so a blurred header can't clip it.
 */
export function MobileNav({ items, phone, facebook, address, textSize }: { items: NavItem[]; phone: string; facebook: string; address: string; textSize?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const path = usePathname();
  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) { setShown(false); return; }
    const t = requestAnimationFrame(() => setShown(true));
    setExpanded(items.find((i) => i.children?.some((c) => isActive(path, c.href)) || (i.href !== "/" && isActive(path, i.href)))?.href ?? null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { cancelAnimationFrame(t); document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const tel = phone.replace(/\D/g, "");
  return (
    <>
      <button type="button" className="btn gap-2" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}>
        <span aria-hidden className="flex w-5 flex-col gap-1"><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /></span>
        เมนู
      </button>
      {mounted && open && createPortal(
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="เมนู" className="fixed inset-0 z-50">
          <button type="button" aria-label="ปิดเมนู" tabIndex={-1} onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`} />
          <div className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-300 ease-out ${shown ? "translate-x-0" : "translate-x-full"}`}>
            <div className="band-kruay-light flex items-center justify-between gap-3 bg-brown-dark px-4 pb-5 pt-4 text-white">
              <span className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-white"><Image src="/logo.webp" alt="" width={48} height={48} /></span>
                <span className="font-display text-xl font-semibold">วัดป่ามหาไชย</span>
              </span>
              <button type="button" onClick={() => setOpen(false)} className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/50 px-4 font-semibold hover:bg-white/10">✕ ปิด</button>
            </div>
            <nav aria-label="เมนูหลัก" className="pattern-soft flex-1 overflow-y-auto px-3 py-4">
              <ul className="space-y-2">
                {items.map((i) => {
                  const isOpen = expanded === i.href;
                  const active = i.href === "/" ? path === "/" : isActive(path, i.href) || !!i.children?.some((c) => isActive(path, c.href));
                  return (
                    <li key={i.href} className={`overflow-hidden rounded-xl border bg-white ${active ? "border-brown" : "border-line"}`}>
                      <div className="flex items-stretch">
                        <Link href={i.href} aria-current={active ? "page" : undefined} className="flex min-h-14 flex-1 items-center gap-3 px-4 text-lg font-medium aria-[current=page]:text-brown-dark">
                          <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brown-tint text-lg">{ICONS[i.label] ?? "•"}</span>
                          {i.label}
                        </Link>
                        {i.children && (
                          <button type="button" onClick={() => setExpanded(isOpen ? null : i.href)} aria-expanded={isOpen} aria-label={`${isOpen ? "ซ่อน" : "แสดง"}เมนูย่อย ${i.label}`}
                            className="flex w-16 shrink-0 cursor-pointer items-center justify-center border-l border-line text-brown hover:bg-cream">
                            <span aria-hidden className={`inline-block text-xl transition-transform ${isOpen ? "rotate-180" : ""}`}>⌄</span>
                          </button>
                        )}
                      </div>
                      {i.children && isOpen && (
                        <ul className="border-t border-line bg-cream/60 py-1">
                          {i.children.map((c) => (
                            <li key={c.href + c.label}>
                              <L href={c.href} aria-current={isActive(path, c.href) ? "page" : undefined} className="flex min-h-12 items-center gap-3 px-6 text-base text-ink hover:text-brown-dark aria-[current=page]:font-semibold aria-[current=page]:text-brown">
                                <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-brown/60" />{c.label}
                              </L>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="space-y-3 border-t-[3px] border-double border-brown/30 bg-white px-4 py-4">
              {textSize}
              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:${tel}`} className="btn btn-primary min-h-12">📞 โทรหาวัด</a>
                <a href={facebook} target="_blank" rel="noopener" className="btn min-h-12">Facebook วัด</a>
              </div>
              <p className="text-center text-sm text-muted">{address}<br />โทร {phone}</p>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
