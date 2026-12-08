import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listEvents } from "@/lib/data";
import { CITIES, GAME_NAMES } from "@/lib/games";
import { Empty, PageHeader } from "@/components/ui";
import { EventCard } from "@/components/cards";

export const metadata = { title: "Events" };

export default async function Events({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser(["player"]);
  const sp = await searchParams;
  const game = GAME_NAMES.includes(sp.game ?? "") ? sp.game! : "";
  const format = ["Online", "LAN"].includes(sp.format ?? "") ? sp.format! : "";
  const city = sp.city ?? "";
  const events = await listEvents({ game, format, city });
  const link = (k: string, v: string) => {
    const p = new URLSearchParams({ ...(game && { game }), ...(format && { format }), ...(city && { city }) });
    if (v) p.set(k, v); else p.delete(k);
    return `/events${p.size ? `?${p}` : ""}`;
  };
  const pill = (active: boolean) => `chip ${active ? "border-accent! bg-accent-subtle! font-semibold" : ""}`;

  return (
    <>
      <PageHeader title="Events" sub="All organizers are verified by the EspHub team." />
      <div className="mb-3 flex flex-wrap gap-2" aria-label="Filter by game">
        <Link href={link("game", "")} className={pill(!game)}>All games</Link>
        {GAME_NAMES.map((g) => <Link key={g} href={link("game", g)} className={pill(game === g)}>{g}</Link>)}
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {["", "Online", "LAN"].map((f) => <Link key={f} href={link("format", f)} className={pill(format === f)}>{f || "Any format"}</Link>)}
        <form key={`${game}|${format}|${city}`} className="flex items-center gap-2">
          {game && <input type="hidden" name="game" value={game} />}{format && <input type="hidden" name="format" value={format} />}
          <label className="sr-only" htmlFor="city">City</label>
          <select id="city" name="city" defaultValue={city} className="field h-9 w-40 py-1.5 text-sm"><option value="">Any city</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
          <button className="btn btn-secondary btn-sm">Go</button>
        </form>
      </div>
      {events.length ? (
        <div className="stagger grid gap-3 md:grid-cols-2">{events.map((e) => <EventCard key={e.id} ev={e} />)}</div>
      ) : <Empty title="No events match">Try another game or format. <Link href="/events" className="text-accent">Show all events</Link></Empty>}
    </>
  );
}
