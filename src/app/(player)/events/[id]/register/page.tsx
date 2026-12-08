import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { eligibility, getEvent, myTeams, teamMembers, teamRegistration } from "@/lib/data";
import { fmtDateTime } from "@/lib/format";
import { registerTeam } from "@/app/actions";
import { Avatar, Card, PageHeader } from "@/components/ui";
import { PendingButton } from "@/components/PendingButton";

export const metadata = { title: "Confirm registration" };

export default async function Register({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser(["player"]);
  const ev = await getEvent(Number((await params).id));
  if (!ev || ev.status !== "open") notFound();
  if (await teamRegistration(ev.id, u.id)) redirect(`/events/${ev.id}`);
  const team = (await myTeams(u.id)).find((t) => t.captain_id === u.id && t.game === ev.game) ?? null;
  const { ok } = await eligibility(ev, team);
  if (!ok || !team) redirect(`/events/${ev.id}`);
  const members = await teamMembers(team.id);
  const full = ev.reg_count >= ev.slots;

  return (
    <>
      <PageHeader title="Confirm your roster" back={`/events/${ev.id}`} sub={`${ev.title} · ${fmtDateTime(ev.starts_at)}`} />
      <Card className="max-w-xl">
        <p className="t-label">Team</p>
        <p className="t-h2 mt-1">{team.name}</p>
        <ul className="mt-4 divide-y divide-line">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-2.5">
              <Avatar name={m.name} size="sm" />
              <span className="flex-1 font-medium">{m.name}</span>
              <span className="text-sm text-muted">{m.role_label} · {m.rank ?? "No rank"}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-bg px-3 py-2.5 text-sm text-muted">Your teammates get a notification when you confirm. {full ? "The event is full, so you'll join the waitlist." : "Check in opens 30 minutes before the start."}</p>
        <form action={registerTeam} className="mt-5">
          <input type="hidden" name="event" value={ev.id} />
          <input type="hidden" name="team" value={team.id} />
          <PendingButton className="btn btn-primary w-full">{full ? "Join waitlist" : "Confirm registration"}</PendingButton>
        </form>
      </Card>
    </>
  );
}
