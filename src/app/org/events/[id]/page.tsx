import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { eventRegistrations, getEvent } from "@/lib/data";
import { ago, fmtDateTime, toLocalInput } from "@/lib/format";
import { changeEventTime, deleteEvent, publishEvent } from "@/app/actions";
import { Badge, Card, Meter, PageHeader, Stat } from "@/components/ui";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { PendingButton } from "@/components/PendingButton";

export default async function ManageEvent({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser(["organizer"]);
  const ev = await getEvent(Number((await params).id));
  if (!ev || ev.organizer_id !== u.id) notFound();
  const regs = await eventRegistrations(ev.id);
  const draft = ev.status === "draft";

  return (
    <>
      <PageHeader title={ev.title} back="/org" sub={<>{ev.game} · {ev.format}{ev.city ? ` · ${ev.city}` : ""} · {draft ? <Badge>Draft</Badge> : <Badge tone="accent">Published</Badge>}</>}
        action={<Link href={`/org/events/${ev.id}/edit`} className="btn btn-secondary btn-sm"><Pencil className="size-4" aria-hidden />Edit</Link>} />

      {draft && (
        <Card className="mb-6 flex flex-col gap-3 border-accent! sm:flex-row sm:items-center">
          <p className="flex-1 text-sm">This event is a draft. Players can't see it until you publish.</p>
          <div className="flex gap-2">
            <form action={deleteEvent}><input type="hidden" name="id" value={ev.id} /><ConfirmSubmit label="Delete draft" className="btn btn-ghost btn-sm text-danger" title={`Delete ${ev.title}?`} message="This draft and everything in it will be deleted. This can't be undone." confirmLabel="Delete draft" /></form>
            <form action={publishEvent}><input type="hidden" name="id" value={ev.id} /><PendingButton className="btn btn-primary btn-sm" disabled={u.org_status !== "approved"}>Publish now</PendingButton></form>
          </div>
        </Card>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Starts" value={fmtDateTime(ev.starts_at).split(" · ")[0]} sub={fmtDateTime(ev.starts_at).split(" · ")[1]} />
        <Stat label="Registered" value={`${ev.reg_count}/${ev.slots}`} sub="teams" />
        <Stat label="Waitlist" value={ev.wait_count} sub="teams" />
        <Stat label="Players" value={regs.filter((r) => r.status === "confirmed").reduce((n, r) => n + r.members, 0)} sub="confirmed" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center gap-3"><h2 className="t-h2">Registrations</h2><div className="w-32"><Meter value={ev.reg_count} max={ev.slots} /></div></div>
          {regs.length ? (
            <div className="overflow-x-auto rounded-2xl border border-line bg-card">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-muted"><tr><th className="px-4 py-3 font-medium">#</th><th className="px-4 py-3 font-medium">Team</th><th className="px-4 py-3 font-medium">Captain</th><th className="px-4 py-3 font-medium">Players</th><th className="px-4 py-3 font-medium">Status</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {regs.map((r, i) => (
                    <tr key={r.team_id}>
                      <td className="px-4 py-3 text-muted">{i + 1}</td>
                      <td className="px-4 py-3 font-semibold">{r.team_name}<p className="text-xs font-normal text-muted">{ago(r.created_at)}</p></td>
                      <td className="px-4 py-3">{r.captain_name}</td>
                      <td className="px-4 py-3">{r.members}/{ev.team_size}</td>
                      <td className="px-4 py-3">{r.status === "waitlist" ? <Badge tone="warn">Waitlist</Badge> : <Badge tone="accent">Confirmed</Badge>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Card><p className="text-sm text-muted">No teams yet. {draft ? "Publish the event so players can register." : "Share your event to get registrations."}</p></Card>}
        </section>

        {!draft && (
          <Card className="h-fit">
            <h2 className="t-h2">Change start time</h2>
            <p className="mt-1 text-sm text-muted">Every registered player gets a notification with the new time.</p>
            <form action={changeEventTime} className="mt-4">
              <input type="hidden" name="id" value={ev.id} />
              <label className="text-sm font-medium" htmlFor="new-time">New start (Pakistan time)</label>
              <input id="new-time" name="starts_at" type="datetime-local" required defaultValue={toLocalInput(ev.starts_at)} className="field mt-1.5" />
              <ConfirmSubmit label="Update and notify players" className="btn btn-primary mt-4 w-full" danger={false} title="Change the start time?"
                message={`Every player in the ${regs.length} registered teams gets a notification with the new time. Make sure the new time is right before you send it.`} confirmLabel="Change time" />
            </form>
          </Card>
        )}
      </div>
    </>
  );
}
