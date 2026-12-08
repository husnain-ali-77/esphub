import Link from "next/link";
import { Clock, Plus, XCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { orgEvents } from "@/lib/data";
import { ago, fmtDateTime } from "@/lib/format";
import { reapply } from "@/app/actions";
import { Badge, Card, Empty, Meter, PageHeader, Stat } from "@/components/ui";
import { PendingButton } from "@/components/PendingButton";

export const metadata = { title: "Organizer dashboard" };

export default async function OrgDashboard() {
  const u = await requireUser(["organizer"]);
  const events = await orgEvents(u.id);
  const recent = await q<{ team_name: string; title: string; event_id: number; status: string; created_at: string }>(
    `SELECT t.name AS team_name, e.title, e.id AS event_id, r.status, r.created_at FROM registrations r JOIN events e ON e.id = r.event_id JOIN teams t ON t.id = r.team_id
     WHERE e.organizer_id = $1 ORDER BY r.created_at DESC LIMIT 6`, [u.id]);
  const open = events.filter((e) => e.status === "open");
  const teams = open.reduce((n, e) => n + e.reg_count, 0), slots = open.reduce((n, e) => n + e.slots, 0);
  const next = open.find((e) => new Date(e.starts_at) > new Date());

  return (
    <>
      <PageHeader title={`Welcome, ${u.name}`} sub="Manage your events and registrations."
        action={<Link href="/org/events/new" className="btn btn-primary btn-sm"><Plus className="size-4" aria-hidden />Create event</Link>} />

      {u.org_status === "pending" && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
          <Clock className="mt-0.5 size-5 shrink-0 text-amber-500" aria-hidden />
          <div><p className="font-semibold">Your account is waiting for approval</p><p className="text-sm text-muted">Our team checks every organizer, usually within 24 hours. You can create drafts now and publish once you're approved.</p></div>
        </div>
      )}
      {u.org_status === "rejected" && (
        <Card className="mb-6 border-danger/50!">
          <p className="flex items-center gap-2 font-semibold"><XCircle className="size-5 text-danger" aria-hidden />Your application was not approved</p>
          <p className="mt-1 text-sm text-muted">Reason: {u.reject_reason || "Not given"}. Update your details and apply again.</p>
          <form action={reapply} className="mt-4 space-y-3">
            <textarea name="org_note" defaultValue={u.org_note} className="field" aria-label="About your past events" />
            <input name="org_links" defaultValue={u.org_links} className="field" aria-label="Proof links" placeholder="Proof links" />
            <PendingButton className="btn btn-primary btn-sm">Apply again</PendingButton>
          </form>
        </Card>
      )}

      <div className="stagger mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Live events" value={open.length} />
        <Stat label="Teams registered" value={teams} sub={`of ${slots} slots`} />
        <Stat label="Drafts" value={events.length - open.length} />
        <Stat label="Next event" value={next ? fmtDateTime(next.starts_at).split(" · ")[0] : "—"} sub={next?.title} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="t-h2 mb-3">My events</h2>
          {events.length ? (
            <div className="overflow-x-auto rounded-2xl border border-line bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-muted"><tr><th className="px-4 py-3 font-medium">Event</th><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Teams</th><th className="px-4 py-3 font-medium">Status</th></tr></thead>
                <tbody className="stagger divide-y divide-line">
                  {events.map((e) => (
                    <tr key={e.id} className="hover:bg-raised">
                      <td className="px-4 py-3"><Link href={`/org/events/${e.id}`} className="font-semibold hover:text-accent">{e.title}</Link><p className="text-xs text-muted">{e.game} · {e.format}</p></td>
                      <td className="whitespace-nowrap px-4 py-3">{fmtDateTime(e.starts_at)}</td>
                      <td className="px-4 py-3"><div className="flex w-28 items-center gap-2"><Meter value={e.reg_count} max={e.slots} /><span className="shrink-0 text-xs">{e.reg_count}/{e.slots}</span></div></td>
                      <td className="px-4 py-3">{e.status === "draft" ? <Badge>Draft</Badge> : e.reg_count >= e.slots ? <Badge tone="danger">Full</Badge> : <Badge tone="accent">Open</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="No events yet"><Link href="/org/events/new" className="text-accent">Create your first event</Link></Empty>}
        </section>
        <section>
          <h2 className="t-h2 mb-3">Recent registrations</h2>
          <Card className="p-0!">
            {recent.length ? (
              <ul className="divide-y divide-line">
                {recent.map((r, i) => <li key={i} className="px-4 py-3"><p className="text-sm"><b>{r.team_name}</b> {r.status === "waitlist" ? "joined the waitlist for" : "registered for"} <Link href={`/org/events/${r.event_id}`} className="text-accent">{r.title}</Link></p><p className="text-xs text-muted">{ago(r.created_at)}</p></li>)}
              </ul>
            ) : <p className="p-4 text-sm text-muted">No registrations yet.</p>}
          </Card>
        </section>
      </div>
    </>
  );
}
