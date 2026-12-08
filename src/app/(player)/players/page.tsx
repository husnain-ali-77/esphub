import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { findPlayers, mainGame } from "@/lib/data";
import { CITIES, GAME_NAMES, gameInfo } from "@/lib/games";
import { Empty, PageHeader } from "@/components/ui";
import { PlayerRow } from "@/components/cards";

export const metadata = { title: "Find players" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

export default async function Players({ searchParams }: { searchParams: SP }) {
  const u = await requireUser(["player"]);
  const sp = await searchParams;
  const mg = await mainGame(u.id);
  const game = GAME_NAMES.includes(one(sp.game)) ? one(sp.game) : mg?.game ?? GAME_NAMES[0];
  const info = gameInfo(game);
  const roles = many(sp.role).filter((r) => info.roles.includes(r));
  const city = one(sp.city);
  const minRank = Number(one(sp.min)) || 0;
  const available = one(sp.available) === "1";
  const results = await findPlayers(u, { game, roles, city, minRank, available });
  const filtered = roles.length || city || minRank || available;

  return (
    <>
      <PageHeader title="Find players" sub="Sorted by hours you're both usually free." />
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <form key={JSON.stringify(sp)} className="h-fit rounded-2xl border border-line bg-card p-4" aria-label="Filters">
          <p className="mb-3 flex items-center gap-2 font-semibold"><SlidersHorizontal className="size-4" aria-hidden />Filters</p>
          <label className="mb-4 block text-sm font-medium">Game
            <select name="game" defaultValue={game} className="field mt-1.5">{GAME_NAMES.map((g) => <option key={g}>{g}</option>)}</select>
          </label>
          <fieldset className="mb-4">
            <legend className="mb-1.5 text-sm font-medium">Role</legend>
            <div className="flex flex-wrap gap-2">
              {info.roles.map((r) => <label key={r} className="chip relative"><input type="checkbox" name="role" value={r} defaultChecked={roles.includes(r)} />{r}</label>)}
            </div>
          </fieldset>
          <label className="mb-4 block text-sm font-medium">City
            <select name="city" defaultValue={city} className="field mt-1.5"><option value="">Any city</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="mb-4 block text-sm font-medium">Minimum rank
            <select name="min" defaultValue={String(minRank)} className="field mt-1.5">{info.ranks.map((r, i) => <option key={r} value={i}>{i === 0 ? "Any rank" : `${r} or higher`}</option>)}</select>
          </label>
          <label className="chip relative mb-4"><input type="checkbox" name="available" value="1" defaultChecked={available} />Plays today</label>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm flex-1">Apply</button>
            {filtered ? <Link href={`/players?game=${encodeURIComponent(game)}`} className="btn btn-ghost btn-sm">Clear</Link> : null}
          </div>
        </form>

        <section aria-live="polite">
          <p className="mb-3 text-sm text-muted">{results.length} {game} player{results.length === 1 ? "" : "s"}</p>
          {results.length ? (
            <div className="stagger grid gap-2">{results.map((p) => <PlayerRow key={p.id} p={p} />)}</div>
          ) : (
            <Empty title="No players match these filters">Try removing a role or choosing “Any city”. <Link href={`/players?game=${encodeURIComponent(game)}`} className="text-accent">Clear filters</Link></Empty>
          )}
        </section>
      </div>
    </>
  );
}
