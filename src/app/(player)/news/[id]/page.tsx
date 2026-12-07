import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getNews } from "@/lib/data";
import { ago } from "@/lib/format";
import { Badge, PageHeader } from "@/components/ui";

export default async function NewsArticle({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(["player"]);
  const n = await getNews(Number((await params).id));
  if (!n) notFound();
  return (
    <article className="max-w-2xl">
      <PageHeader title={n.title} back="/news" sub={<><Badge tone="accent">{n.game}</Badge> <span className="ml-1 text-sm">{n.author_name} · {ago(n.created_at)}</span></>} />
      <p className="whitespace-pre-line text-lg leading-relaxed">{n.body}</p>
    </article>
  );
}
