import Link from "next/link";
import { CalendarDays, MapPin, Trophy, Wifi } from "lucide-react";
import type { EventRow } from "@/lib/data";
import { countdown, fmtDateTime } from "@/lib/format";
import { gameInfo } from "@/lib/games";
import { Avatar, Badge, Meter } from "./ui";

export function EventCard({ ev, extra }: { ev: EventRow; extra?: React.ReactNode }) {
  const full = ev.reg_count >= ev.slots;
  return (
    <Link href={`/events/${ev.id}`} className="block rounded-2xl border border-line bg-card p-4 transition hover:border-input">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5"><Badge tone="accent">{gameInfo(ev.game).short}</Badge><Badge>{ev.format}</Badge>{full && <Badge tone="danger">Full · waitlist</Badge>}</div>
          <h3 className="t-h2 mt-2 truncate">{ev.title}</h3>
          <p className="text-sm text-muted">by {ev.org_name}</p>
        </div>
        <span className="shrink-0 rounded-lg bg-raised px-2 py-1 text-xs font-semibold">{countdown(ev.starts_at)}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span className="flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden />{fmtDateTime(ev.starts_at)}</span>
        <span className="flex items-center gap-1.5">{ev.format === "LAN" ? <MapPin className="size-4" aria-hidden /> : <Wifi className="size-4" aria-hidden />}{ev.format === "LAN" ? ev.city : "Online"}</span>
        {ev.prize && <span className="flex items-center gap-1.5"><Trophy className="size-4" aria-hidden />{ev.prize}</span>}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <Meter value={ev.reg_count} max={ev.slots} />
        <span className="shrink-0 text-xs text-muted">{ev.reg_count}/{ev.slots} teams</span>
      </div>
      {extra}
    </Link>
  );
}

export function PlayerRow({ p }: { p: { id: number; name: string; city: string; rank: string; role: string; shared: number; invited?: boolean } }) {
  return (
    <Link href={`/players/${p.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3.5 transition hover:border-input">
      <Avatar name={p.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{p.name}</p>
        <p className="truncate text-sm text-muted">{p.rank} · {p.role} · {p.city}</p>
      </div>
      <div className="text-right">
        {p.invited ? <Badge>Invited</Badge> : <Badge tone={p.shared >= 10 ? "accent" : "neutral"}>{p.shared}h shared</Badge>}
      </div>
    </Link>
  );
}
