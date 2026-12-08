import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listEvents, listNews, mainGame, myRegistrations, myTeams, pendingInvites, suggestedPlayers } from "@/lib/data";
import { ago, fmtDateTime } from "@/lib/format";
import { Badge, Card, Empty } from "@/components/ui";
import { EventCard, PlayerRow } from "@/components/cards";

export const metadata = { title: "Home" };

export default async function Home() {
  const u = await requireUser(["player"]);
  const [mg, teams, regs, invites, suggested, events, news] = await Promise.all([
    mainGame(u.id), myTeams(u.id), myRegistrations(u.id), pendingInvites(u.id), suggestedPlayers(u, 3), listEvents(), listNews(),
  ]);
  const regIds = new Set(regs.map((r) => r.id));
  const forYou = events.filter((e) => !regIds.has(e.id) && (!mg || teams.some((t) => t.game === e.game) || e.game === mg.game)).slice(0, 2);

  return (
    <>
      <div className="mb-6">
        <h1 className="t-h1">Hi {u.name} 👋</h1>
        <p className="mt-1 text-muted">{mg ? `${mg.game} · ${mg.rank} · ${mg.role}` : "Add a game to your profile to get matches"}</p>
      </div>

      {invites.length > 0 && (
        <Link href="/notifications" className="mb-6 flex items-center gap-3 rounded-2xl border border-accent bg-accent-subtle p-4">
          <Mail className="size-5 text-accent" aria-hidden />
          <span className="flex-1"><b>{invites.length} team invite{invites.length > 1 ? "s" : ""}</b> waiting · from {invites.map((i) => i.from_name).join(", ")}</span>
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section>
            <div className="mb-3 flex items-center justify-between"><h2 className="t-h2">Your upcoming events</h2><Link href="/events" className="text-sm text-accent">Browse events</Link></div>
            {regs.length ? (
              <div className="stagger grid gap-3">
                {regs.map((r) => <EventCard key={r.id} ev={r} extra={<p className="mt-3 text-sm">{r.reg_status === "waitlist" ? <Badge tone="warn">Waitlist</Badge> : <Badge tone="accent">Registered</Badge>} <span className="text-muted">as {r.team_name}</span></p>} />)}
              </div>
            ) : <Empty title="No events yet">Find an event your squad can enter. <Link href="/events" className="text-accent">See events</Link></Empty>}
          </section>

          {forYou.length > 0 && (
            <section>
              <h2 className="t-h2 mb-3">Events for you</h2>
              <div className="stagger grid gap-3 md:grid-cols-2">{forYou.map((e) => <EventCard key={e.id} ev={e} />)}</div>
            </section>
          )}

          <section>
            <div className="mb-3 flex items-center justify-between"><h2 className="t-h2">Players who fit your schedule</h2><Link href="/players" className="text-sm text-accent">Find more</Link></div>
            {suggested.length ? <div className="stagger grid gap-2">{suggested.map((p) => <PlayerRow key={p.id} p={p} />)}</div> : <Empty title="No matches yet" />}
          </section>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="mb-3 flex items-center justify-between"><h2 className="t-h2">My teams</h2><Link href="/team/new" className="text-sm text-accent">New team</Link></div>
            {teams.length ? (
              <ul className="space-y-2">
                {teams.map((t) => (
                  <li key={t.id}><Link href={`/team/${t.id}`} className="flex items-center justify-between rounded-xl bg-bg px-3 py-2.5 hover:bg-raised">
                    <span><span className="block font-semibold">{t.name}</span><span className="text-xs text-muted">{t.game} · {t.member_count} players{t.captain_id === u.id ? " · Captain" : ""}</span></span>
                    <ArrowRight className="size-4 text-muted" aria-hidden />
                  </Link></li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted">You're not in a team yet. Invite players or <Link href="/team/new" className="text-accent">create one</Link>.</p>}
          </Card>
          <Card>
            <div className="mb-3 flex items-center justify-between"><h2 className="t-h2">Latest news</h2><Link href="/news" className="text-sm text-accent">All news</Link></div>
            <ul className="space-y-3">
              {news.slice(0, 3).map((n) => (
                <li key={n.id}><Link href={`/news/${n.id}`} className="block hover:text-accent"><span className="block text-sm font-semibold">{n.title}</span><span className="text-xs text-muted">{n.game} · {ago(n.created_at)}</span></Link></li>
              ))}
            </ul>
          </Card>
          {regs[0] && <p className="text-xs text-muted">Next match: {regs[0].title}, {fmtDateTime(regs[0].starts_at)}</p>}
        </div>
      </div>
    </>
  );
}
