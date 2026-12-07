import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, CheckCircle2, MapPin, Trophy, Users, Wifi, XCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { eligibility, getEvent, myTeams, teamRegistration } from "@/lib/data";
import { countdown, fmtDateTime } from "@/lib/format";
import { gameInfo } from "@/lib/games";
import { Badge, Card, Meter, PageHeader } from "@/components/ui";

export default async function EventPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const u = await requireUser(["player"]);
  const ev = await getEvent(Number((await params).id));
  if (!ev || ev.status !== "open") notFound();
  const tab = (await searchParams).tab === "rules" ? "rules" : "overview";
  const [reg, teams] = await Promise.all([teamRegistration(ev.id, u.id), myTeams(u.id)]);
  const myTeam = teams.find((t) => t.captain_id === u.id && t.game === ev.game) ?? null;
  const memberOf = teams.find((t) => t.game === ev.game && t.captain_id !== u.id);
  const elig = await eligibility(ev, myTeam);
  const full = ev.reg_count >= ev.slots;
  const minRank = ev.min_rank_value !== null ? gameInfo(ev.game).ranks[ev.min_rank_value] : null;

  return (
    <>
      <PageHeader title={ev.title} back="/events" sub={<span className="inline-flex items-center gap-1.5">by {ev.org_name}<BadgeCheck className="size-4 text-accent" aria-label="Verified organizer" /></span>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              [CalendarDays, "When", fmtDateTime(ev.starts_at)],
              [ev.format === "LAN" ? MapPin : Wifi, "Where", ev.format === "LAN" ? `${ev.city} (LAN)` : "Online"],
              [Users, "Team size", `${ev.team_size} players${minRank ? ` · ${minRank}+` : ""}`],
              [Trophy, "Prize", ev.prize || "No prize"],
            ].map(([Icon, l, v]) => {
              const I = Icon as typeof Trophy;
              return <Card key={l as string} className="p-3!"><I className="size-4 text-accent" aria-hidden /><p className="t-label mt-2">{l as string}</p><p className="mt-0.5 text-sm font-semibold">{v as string}</p></Card>;
            })}
          </div>
          <div className="mb-4 flex gap-1 border-b border-line" role="tablist">
            {(["overview", "rules"] as const).map((t) => (
              <Link key={t} href={`/events/${ev.id}${t === "rules" ? "?tab=rules" : ""}`} role="tab" aria-selected={tab === t} scroll={false}
                className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-medium capitalize ${tab === t ? "border-accent" : "border-transparent text-muted"}`}>{t}</Link>
            ))}
          </div>
          <Card><p className="whitespace-pre-line leading-relaxed">{tab === "rules" ? ev.rules || "The organizer hasn't added rules yet." : ev.description}</p></Card>
        </div>

        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between"><span className="t-label">Slots</span><span className="text-sm font-semibold">{ev.reg_count}/{ev.slots} teams</span></div>
            <div className="mt-2"><Meter value={ev.reg_count} max={ev.slots} /></div>
            <p className="mt-2 text-sm text-muted">{full ? `Full · ${ev.wait_count} on waitlist` : `${ev.slots - ev.reg_count} slots left`} · Starts in {countdown(ev.starts_at)}</p>
            {ev.reg_closes && <p className="mt-1 text-xs text-muted">Registration closes {fmtDateTime(ev.reg_closes)}</p>}
          </Card>

          {reg ? (
            <Card className="border-accent!">
              <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-5 text-accent" aria-hidden />{reg.status === "waitlist" ? "You're on the waitlist" : "You're registered"}</p>
              <p className="mt-1 text-sm text-muted">as {reg.team_name}. {reg.status === "waitlist" ? "We'll notify you if a slot opens." : "Check in 30 minutes before start."}</p>
            </Card>
          ) : (
            <Card>
              <h2 className="t-h2">Can your team enter?</h2>
              {myTeam && <p className="mt-1 text-sm text-muted">Checking {myTeam.name}</p>}
              <ul className="mt-3 space-y-2">
                {elig.checks.map((c) => (
                  <li key={c.label} className="flex items-start gap-2 text-sm">
                    {c.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /> : <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />}
                    <span><span className="sr-only">{c.ok ? "Met: " : "Not met: "}</span>{c.label}</span>
                  </li>
                ))}
              </ul>
              {elig.ok ? (
                <Link href={`/events/${ev.id}/register`} className="btn btn-primary mt-4 w-full">{full ? "Join waitlist" : "Register team"}</Link>
              ) : memberOf ? (
                <p className="mt-4 text-sm text-muted">You're in {memberOf.name}. Only the captain ({memberOf.captain_name}) can register the team.</p>
              ) : !myTeam ? (
                <Link href="/team/new" className="btn btn-secondary mt-4 w-full">Create a {ev.game} team</Link>
              ) : (
                <Link href={`/players?game=${encodeURIComponent(ev.game)}`} className="btn btn-secondary mt-4 w-full">Find players</Link>
              )}
              {full && <p className="mt-2 text-center text-xs text-muted"><Badge tone="warn">Full</Badge> New teams go on the waitlist.</p>}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
