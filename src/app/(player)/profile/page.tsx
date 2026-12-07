import Link from "next/link";
import { MapPin, Pencil, PlayCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { gamesOf, myTeams } from "@/lib/data";
import { DAYS, SLOTS, splitList } from "@/lib/games";
import { Avatar, Badge, Card, PageHeader } from "@/components/ui";

export const metadata = { title: "My profile" };

export default async function Profile() {
  const u = await requireUser(["player"]);
  const [games, teams] = await Promise.all([gamesOf(u.id), myTeams(u.id)]);
  const days = splitList(u.days), slots = splitList(u.slots), clips = splitList(u.clips.replace(/\n/g, ","));
  return (
    <>
      <PageHeader title="My profile" action={<Link href="/profile/edit" className="btn btn-secondary btn-sm"><Pencil className="size-4" aria-hidden />Edit</Link>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="flex items-center gap-4">
              <Avatar name={u.name} size="lg" />
              <div>
                <p className="t-h2">{u.name}</p>
                <p className="flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-4" aria-hidden />{u.city || "City not set"}</p>
                {u.bio && <p className="mt-1 text-sm">{u.bio}</p>}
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
            <h2 className="t-h2">Availability</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">{DAYS.map((d) => <span key={d} className={`rounded-lg px-2.5 py-1.5 text-sm ${days.includes(d) ? "bg-accent-subtle font-semibold text-accent" : "text-muted opacity-60"}`}>{d}</span>)}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">{SLOTS.filter((s) => slots.includes(s.key)).map((s) => <span key={s.key} className="rounded-lg bg-raised px-2.5 py-1.5 text-sm">{s.label} · {s.time}</span>)}</div>
          </Card>
          <Card>
            <h2 className="t-h2 mb-2">Clips</h2>
            {clips.length ? <ul className="space-y-2">{clips.map((c) => <li key={c}><a href={c} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-accent hover:underline"><PlayCircle className="size-4" aria-hidden />{c}</a></li>)}</ul>
              : <p className="text-sm text-muted">No clips yet. <Link href="/profile/edit" className="text-accent">Add your best plays</Link> so captains can see your skill.</p>}
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <h2 className="t-h2">Contact</h2>
            <p className="mt-1 text-sm">{u.contact || "Not added"}</p>
            <p className="mt-1 text-xs text-muted">Only shown to players you've connected with.</p>
          </Card>
          <Card>
            <h2 className="t-h2 mb-2">Teams</h2>
            {teams.length ? <ul className="space-y-1">{teams.map((t) => <li key={t.id}><Link href={`/team/${t.id}`} className="text-sm hover:text-accent">{t.name} <span className="text-muted">· {t.game}</span></Link></li>)}</ul> : <p className="text-sm text-muted">No team yet.</p>}
          </Card>
          <Link href="/settings" className="btn btn-secondary w-full">Settings</Link>
        </div>
      </div>
    </>
  );
}
