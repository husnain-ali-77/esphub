import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listNews } from "@/lib/data";
import { ago } from "@/lib/format";
import { Badge, Empty, PageHeader } from "@/components/ui";

export const metadata = { title: "News" };
const TOPICS = ["", "PUBG Mobile", "Valorant", "Free Fire", "COD Mobile", "Events", "Platform"];

export default async function News({ searchParams }: { searchParams: Promise<{ game?: string }> }) {
  await requireUser(["player"]);
  const game = TOPICS.includes((await searchParams).game ?? "") ? (await searchParams).game ?? "" : "";
  const news = await listNews(game || undefined);
  const [top, ...rest] = news;
  return (
    <>
      <PageHeader title="News" sub="Esports updates from EspHub and verified organizers." />
      <div className="mb-6 flex flex-wrap gap-2">
        {TOPICS.map((t) => <Link key={t} href={t ? `/news?game=${encodeURIComponent(t)}` : "/news"} className={`chip ${game === t ? "border-accent! bg-accent-subtle! font-semibold" : ""}`}>{t || "All"}</Link>)}
      </div>
      {!top ? <Empty title="No news in this topic yet" /> : (
        <>
          <Link href={`/news/${top.id}`} className="lift mb-4 block rounded-2xl border border-line bg-card p-5 hover:border-input md:p-6">
            <Badge tone="accent">{top.game}</Badge>
            <h2 className="t-h1 mt-3">{top.title}</h2>
            <p className="mt-2 line-clamp-2 text-muted">{top.body}</p>
            <p className="mt-3 text-sm text-muted">{top.author_name} · {ago(top.created_at)}</p>
          </Link>
          <div className="stagger grid gap-3 md:grid-cols-2">
            {rest.map((n) => (
              <Link key={n.id} href={`/news/${n.id}`} className="lift rounded-2xl border border-line bg-card p-4 hover:border-input">
                <Badge>{n.game}</Badge>
                <h3 className="t-h2 mt-2">{n.title}</h3>
                <p className="mt-2 text-sm text-muted">{n.author_name} · {ago(n.created_at)}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
