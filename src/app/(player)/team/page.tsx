import Link from "next/link";
import { Crown, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { myTeams } from "@/lib/data";
import { gameInfo } from "@/lib/games";
import { Badge, Empty, Meter, PageHeader } from "@/components/ui";

export const metadata = { title: "My teams" };

export default async function Teams() {
  const u = await requireUser(["player"]);
  const teams = await myTeams(u.id);
  return (
    <>
      <PageHeader title="My teams" sub="One team per game is usually enough." action={<Link href="/team/new" className="btn btn-primary btn-sm"><Plus className="size-4" aria-hidden />New team</Link>} />
      {teams.length ? (
        <div className="stagger grid gap-3 md:grid-cols-2">
          {teams.map((t) => {
            const size = gameInfo(t.game).teamSize;
            return (
              <Link key={t.id} href={`/team/${t.id}`} className="lift rounded-2xl border border-line bg-card p-4 hover:border-input">
                <div className="flex items-center justify-between"><h2 className="t-h2">{t.name}</h2>{t.captain_id === u.id && <Badge tone="accent"><Crown className="size-3" aria-hidden />Captain</Badge>}</div>
                <p className="text-sm text-muted">{t.game} · {t.city || "No city"} · Captain {t.captain_name}</p>
                <div className="mt-3 flex items-center gap-3"><Meter value={t.member_count} max={size} /><span className="shrink-0 text-xs text-muted">{t.member_count}/{size} players</span></div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Empty title="You're not in a team yet">Create one and invite players, or accept an invite from a captain. <Link href="/team/new" className="text-accent">Create a team</Link></Empty>
      )}
    </>
  );
}
