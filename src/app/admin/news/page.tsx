import { requireUser } from "@/lib/auth";
import { listNews } from "@/lib/data";
import { ago } from "@/lib/format";
import { Badge, Card, PageHeader } from "@/components/ui";
import { NewsForm } from "@/components/NewsForm";

export const metadata = { title: "Post news" };

export default async function AdminNews() {
  await requireUser(["admin"]);
  const news = await listNews();
  return (
    <>
      <PageHeader title="Post news" sub="Posts appear in every player's News tab." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card><NewsForm /></Card>
        <Card className="h-fit">
          <h2 className="t-h2 mb-3">Recent posts</h2>
          <ul className="space-y-3">{news.slice(0, 8).map((n) => <li key={n.id}><p className="text-sm font-semibold">{n.title}</p><p className="text-xs text-muted"><Badge>{n.game}</Badge> {n.author_name} · {ago(n.created_at)}</p></li>)}</ul>
        </Card>
      </div>
    </>
  );
}
