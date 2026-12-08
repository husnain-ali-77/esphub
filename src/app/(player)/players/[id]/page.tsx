import { notFound, redirect } from "next/navigation";
import { Clock, Lock, MapPin, PlayCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { gamesOf, getUser, inviteBetween, myTeams } from "@/lib/data";
import { DAYS, INVITE_MESSAGES, SLOTS, sharedHours, splitList } from "@/lib/games";
import { respondInvite, sendInvite } from "@/app/actions";
import { Avatar, Badge, Card, PageHeader } from "@/components/ui";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { PendingButton } from "@/components/PendingButton";

export default async function PlayerProfile({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser(["player"]);
  const id = Number((await params).id);
  if (id === me.id) redirect("/profile");
  const p = await getUser(id);
  if (!p || p.role !== "player") notFound();
  const [games, myGames, invite, teams] = await Promise.all([gamesOf(id), gamesOf(me.id), inviteBetween(me.id, id), myTeams(me.id)]);
  const shared = sharedHours(me, p);
  const connected = invite?.status === "accepted";
  const pendingFromMe = invite?.status === "pending" && invite.from_id === me.id;
  const pendingToMe = invite?.status === "pending" && invite.from_id === id;
  const commonGames = games.filter((g) => myGames.some((m) => m.game === g.game));
  const pDays = splitList(p.days), mDays = splitList(me.days), pSlots = splitList(p.slots), mSlots = splitList(me.slots);
  const clips = splitList(p.clips.replace(/\n/g, ","));

  return (
    <>
      <PageHeader title={p.name} back="/players" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="flex items-center gap-4">
              <Avatar name={p.name} size="lg" />
              <div>
                <p className="flex items-center gap-1.5 text-muted"><MapPin className="size-4" aria-hidden />{p.city || "City not set"}</p>
                {p.bio && <p className="mt-1">{p.bio}</p>}
              </div>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {games.map((g) => (
                <div key={g.game} className="rounded-xl bg-bg p-3">
                  <p className="flex items-center justify-between text-sm font-semibold">{g.game}{g.is_main && <Badge tone="accent">Main</Badge>}</p>
                  <p className="mt-1 text-sm text-muted">{g.rank} · {g.role}{g.ign ? ` · ${g.ign}` : ""}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="t-h2 flex items-center gap-2"><Clock className="size-5 text-accent" aria-hidden />{shared} hours a week you're both free</h2>
            <p className="mt-1 text-sm text-muted">Green means you both usually play then.</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {DAYS.map((d) => {
                const both = pDays.includes(d) && mDays.includes(d), them = pDays.includes(d);
                return <span key={d} className={`rounded-lg px-2.5 py-1.5 text-sm ${both ? "bg-accent text-on-accent font-semibold" : them ? "bg-raised" : "text-muted line-through opacity-60"}`}>{d}</span>;
              })}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SLOTS.map((s) => {
                const both = pSlots.includes(s.key) && mSlots.includes(s.key), them = pSlots.includes(s.key);
                return <span key={s.key} className={`rounded-lg px-2.5 py-1.5 text-sm ${both ? "bg-accent text-on-accent font-semibold" : them ? "bg-raised" : "text-muted line-through opacity-60"}`}>{s.label}</span>;
              })}
            </div>
          </Card>

          {clips.length > 0 && (
            <Card>
              <h2 className="t-h2 mb-3">Clips</h2>
              <ul className="space-y-2">{clips.map((c) => <li key={c}><a href={c} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-accent hover:underline"><PlayCircle className="size-4" aria-hidden />{c}</a></li>)}</ul>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="t-h2">Contact</h2>
            {connected ? <p className="mt-2">{p.contact || "No contact added yet."}</p>
              : <p className="mt-2 flex items-start gap-2 text-sm text-muted"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden />Shown after {p.name} accepts your invite (or you accept theirs).</p>}
          </Card>

          <Card>
            {connected ? (
              <p className="text-sm"><Badge tone="accent">Connected</Badge> <span className="text-muted">You're teammates now. Message them to plan your next match.</span></p>
            ) : pendingFromMe ? (
              <p className="text-sm"><Badge>Invite sent</Badge> <span className="text-muted">Waiting for {p.name} to reply.</span></p>
            ) : pendingToMe ? (
              <>
                <h2 className="t-h2">{p.name} invited you</h2>
                <div className="mt-3 flex gap-2">
                  <form action={respondInvite} className="flex-1"><input type="hidden" name="id" value={invite!.id} /><input type="hidden" name="accept" value="1" /><input type="hidden" name="back" value={`/players/${id}`} /><PendingButton className="btn btn-primary w-full">Accept</PendingButton></form>
                  <form action={respondInvite} className="flex-1"><input type="hidden" name="id" value={invite!.id} /><input type="hidden" name="accept" value="0" /><input type="hidden" name="back" value={`/players/${id}`} /><ConfirmSubmit label="Decline" className="btn btn-secondary w-full" title={`Decline ${p.name}'s invite?`} message={`${p.name} will be told you declined. You can undo this right after.`} confirmLabel="Decline" /></form>
                </div>
              </>
            ) : (
              <form action={sendInvite}>
                <h2 className="t-h2">Invite {p.name}</h2>
                <input type="hidden" name="to" value={id} />
                <label className="mt-3 block text-sm font-medium">Game
                  <select name="game" className="field mt-1.5" defaultValue={commonGames[0]?.game ?? games[0]?.game}>
                    {(commonGames.length ? commonGames : games).map((g) => <option key={g.game}>{g.game}</option>)}
                  </select>
                </label>
                <fieldset className="mt-3">
                  <legend className="mb-1.5 text-sm font-medium">Message</legend>
                  <div className="space-y-2">
                    {INVITE_MESSAGES.map((m, i) => <label key={m} className="chip relative w-full rounded-xl!"><input type="radio" name="message" value={m} defaultChecked={i === 0} />{m}</label>)}
                  </div>
                </fieldset>
                <p className="mt-3 text-xs text-muted">
                  {teams.some((t) => t.captain_id === me.id) ? "If they accept, they'll join your team for that game (if there's space)." : "You don't captain a team yet, so this is a connection invite."}
                </p>
                <PendingButton className="btn btn-primary mt-4 w-full">Send invite</PendingButton>
              </form>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
