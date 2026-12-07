import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { ago } from "@/lib/format";
import { Badge, Card, PageHeader } from "@/components/ui";
import { NewsForm } from "@/components/NewsForm";

export const metadata = { title: "News" };

export default async function OrgNews() {
  const u = await requireUser(["organizer"]);
  const mine = await q<{ id: number; title: string; game: string; created_at: string }>(`SELECT id, title, game, created_at FROM news WHERE author_id = $1 ORDER BY created_at DESC`, [u.id]);
  return (
    <>
      <PageHeader title="News" sub="Share updates about your events with players." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card><h2 className="t-h2 mb-4">New post</h2><NewsForm disabled={u.org_status !== "approved"} /></Card>
        <Card className="h-fit">
          <h2 className="t-h2 mb-3">Your posts</h2>
          {mine.length ? <ul className="space-y-3">{mine.map((n) => <li key={n.id}><p className="text-sm font-semibold">{n.title}</p><p className="text-xs text-muted"><Badge>{n.game}</Badge> {ago(n.created_at)}</p></li>)}</ul> : <p className="text-sm text-muted">Nothing posted yet.</p>}
        </Card>
      </div>
    </>
  );
}
