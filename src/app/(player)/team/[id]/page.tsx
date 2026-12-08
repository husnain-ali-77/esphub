import Link from "next/link";
import { notFound } from "next/navigation";
import { Crown, UserPlus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getTeam, myRegistrations, teamMembers } from "@/lib/data";
import { gameInfo } from "@/lib/games";
import { fmtDateTime } from "@/lib/format";
import { leaveTeam, removeMember } from "@/app/actions";
import { Avatar, Badge, Card, Meter, PageHeader } from "@/components/ui";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser(["player"]);
  const team = await getTeam(Number((await params).id));
  if (!team) notFound();
  const members = await teamMembers(team.id);
  if (!members.some((m) => m.id === u.id)) notFound();
  const captain = team.captain_id === u.id;
  const size = gameInfo(team.game).teamSize;
  const events = (await myRegistrations(u.id)).filter((e) => e.team_name === team.name);

  return (
    <>
      <PageHeader title={team.name} sub={`${team.game} · ${team.city || "No city"}`} back="/team"
        action={captain && members.length < size ? <Link href={`/players?game=${encodeURIComponent(team.game)}`} className="btn btn-primary btn-sm"><UserPlus className="size-4" aria-hidden />Find players</Link> : undefined} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-3"><h2 className="t-h2">Roster</h2><Meter value={members.length} max={size} /><span className="shrink-0 text-sm text-muted">{members.length}/{size}</span></div>
          {members.length < size && <p className="mb-4 rounded-xl bg-accent-subtle px-3 py-2 text-sm">Most {team.game} events need {size} players. {captain ? "Invite more players to fill your roster." : "Your captain can invite more players."}</p>}
          <ul className="divide-y divide-line">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-3">
                <Avatar name={m.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link href={m.id === u.id ? "/profile" : `/players/${m.id}`} className="font-semibold hover:text-accent">{m.name}{m.id === u.id && " (you)"}</Link>
                  <p className="text-sm text-muted">{m.role_label || "Player"}{m.rank ? ` · ${m.rank}` : ""}</p>
                </div>
                {m.id === team.captain_id ? <Badge tone="accent"><Crown className="size-3" aria-hidden />Captain</Badge>
                  : captain && <form action={removeMember}><input type="hidden" name="team" value={team.id} /><input type="hidden" name="user" value={m.id} /><ConfirmSubmit label="Remove" className="btn btn-ghost btn-sm text-danger" title={`Remove ${m.name}?`} message={`${m.name} will be taken off ${team.name} and notified. You can invite them again later.`} confirmLabel="Remove player" /></form>}
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="t-h2 mb-3">Registered events</h2>
            {events.length ? (
              <ul className="space-y-2">{events.map((e) => <li key={e.id}><Link href={`/events/${e.id}`} className="block rounded-xl bg-bg px-3 py-2 hover:bg-raised"><span className="block text-sm font-semibold">{e.title}</span><span className="text-xs text-muted">{fmtDateTime(e.starts_at)} · {e.reg_status === "waitlist" ? "Waitlist" : "Confirmed"}</span></Link></li>)}</ul>
            ) : <p className="text-sm text-muted">None yet. <Link href={`/events?game=${encodeURIComponent(team.game)}`} className="text-accent">Find {team.game} events</Link></p>}
          </Card>
          <Card>
            <form action={leaveTeam}>
              <input type="hidden" name="team" value={team.id} />
              <p className="mb-3 text-sm text-muted">{captain ? "Deleting the team removes it from all events." : "You can rejoin if the captain invites you again."}</p>
              <ConfirmSubmit label={captain ? "Delete team" : "Leave team"} className="btn btn-danger w-full"
                title={captain ? `Delete ${team.name}?` : `Leave ${team.name}?`}
                message={captain ? `This removes the team for all ${members.length} players and takes it out of every event it's registered for. This can't be undone.` : `You'll be removed from the roster and the captain will be told. You can only rejoin if they invite you again.`}
                confirmLabel={captain ? "Delete team" : "Leave team"} />
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
