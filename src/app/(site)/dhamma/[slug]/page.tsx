import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { playlist } from "@/lib/queries";
import { fileUrl } from "@/lib/storage";
import { AudioPlayer } from "@/components/audio-player";
import { zipLinks } from "@/lib/old-audio";
import { Empty } from "@/components/site-ui";

type P = { params: Promise<{ slug: string }> };
const find = (slug: string) => prisma.audioSeries.findFirst({ where: { slug: decodeURIComponent(slug), published: true } });

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const x = await find((await params).slug);
  return x ? { title: x.title, description: x.summary || `ฟังและดาวน์โหลด ${x.title}${x.speaker ? ` โดย ${x.speaker}` : ""}` } : {};
}

export default async function Series({ params }: P) {
  const x = await find((await params).slug);
  if (!x) notFound();
  const tracks = await playlist({ seriesId: x.id, inSeriesOrder: true });
  const zips = x.zipKey ? [`${fileUrl(x.zipKey)}?dl=${encodeURIComponent(x.title)}`] : zipLinks(x.zipUrl);
  return (
    <div className="wrap py-10">
      <p className="text-sm"><Link href="/dhamma" className="text-brown underline">‹ เสียงธรรมทั้งหมด</Link></p>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0">
          <p className="eyebrow">ชุดเสียงธรรม</p>
          <h1 className="text-3xl sm:text-4xl">{x.title}</h1>
          {x.speaker && <p className="mt-1 text-brown">บรรยายโดย {x.speaker}</p>}
          <p className="mt-2 text-muted">กดปุ่ม ▶ เพื่อฟัง ระบบจะเล่นตอนถัดไปให้เองจนจบชุด</p>
          {x.summary && <p className="mt-3 whitespace-pre-line text-muted">{x.summary}</p>}
          <div className="mt-6">{tracks.length ? <AudioPlayer tracks={tracks} showDownloads /> : <Empty>ชุดนี้ยังไม่มีไฟล์เสียง</Empty>}</div>
        </div>
        <aside className="order-first flex items-center gap-4 lg:order-none lg:block">
          <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-lg border border-line bg-cream lg:w-full">
            {x.coverKey ? <Image src={fileUrl(x.coverKey)!} alt="" fill sizes="260px" className="object-cover" priority /> : <Image src="/logo.webp" alt="" fill sizes="260px" className="object-contain p-3 opacity-60 lg:p-10" />}
          </div>
          <div className="flex-1 lg:mt-1">
            {zips.map((z, i) => (
              <a key={z} href={z} className="btn btn-primary mt-3 w-full" {...(x.zipKey ? {} : { target: "_blank", rel: "noopener" })}>⬇ ดาวน์โหลดทั้งชุด{zips.length > 1 ? ` (ส่วนที่ ${i + 1})` : ""}</a>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
