import Link from "next/link";
import { Bell } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { notifications, pendingInvites } from "@/lib/data";
import { ago } from "@/lib/format";
import { respondInvite } from "@/app/actions";
import { Avatar, Card, Empty, PageHeader } from "@/components/ui";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { PendingButton } from "@/components/PendingButton";

export const metadata = { title: "Notifications" };

export default async function Notifications() {
  const u = await requireUser();
  const [invites, list] = await Promise.all([u.role === "player" ? pendingInvites(u.id) : Promise.resolve([]), notifications(u.id)]);
  // Opening this page counts as reading them.
  if (list.some((n) => !n.read)) await q(`UPDATE notifications SET read = true WHERE user_id = $1 AND NOT read`, [u.id]);

  return (
    <>
      <PageHeader title="Notifications" />
      {invites.length > 0 && (
        <section className="mb-8">
          <h2 className="t-h2 mb-3">Team invites</h2>
          <div className="stagger grid gap-3">
            {invites.map((i) => (
              <Card key={i.id}>
                <div className="flex items-start gap-3">
                  <Avatar name={i.from_name} />
                  <div className="min-w-0 flex-1">
                    <p><Link href={`/players/${i.from_id}`} className="font-semibold hover:text-accent">{i.from_name}</Link> invited you{i.team_name ? <> to <b>{i.team_name}</b></> : null}</p>
                    <p className="text-sm text-muted">{i.game} · {ago(i.created_at)}</p>
                    {i.message && <p className="mt-2 rounded-xl bg-bg px-3 py-2 text-sm">“{i.message}”</p>}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <form action={respondInvite} className="flex-1"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="accept" value="1" /><PendingButton className="btn btn-primary btn-sm w-full">Accept</PendingButton></form>
                  <form action={respondInvite} className="flex-1"><input type="hidden" name="id" value={i.id} /><input type="hidden" name="accept" value="0" /><ConfirmSubmit label="Decline" className="btn btn-secondary btn-sm w-full" title={`Decline ${i.from_name}'s invite?`} message={`${i.from_name} will be told you declined. You can undo this right after.`} confirmLabel="Decline" /></form>
                  <Link href={`/players/${i.from_id}`} className="btn btn-ghost btn-sm">View profile</Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="t-h2 mb-3">Updates</h2>
        {list.length ? (
          <ul className="stagger divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
            {list.map((n) => {
              const body = (
                <div className="flex items-start gap-3 px-4 py-3.5">
                  <span className={`mt-2 size-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-accent"}`} aria-hidden />
                  <div className="min-w-0 flex-1"><p className={n.read ? "text-muted" : ""}>{n.text}</p><p className="mt-0.5 text-xs text-muted">{ago(n.created_at)}</p></div>
                </div>
              );
              return <li key={n.id}>{n.link ? <Link href={n.link} className="block hover:bg-raised">{body}</Link> : body}</li>;
            })}
          </ul>
        ) : <Empty title="You're all caught up"><Bell className="mx-auto mt-2 size-6" aria-hidden /></Empty>}
      </section>
    </>
  );
}
