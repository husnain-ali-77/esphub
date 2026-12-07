import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getEvent, teamRegistration } from "@/lib/data";
import { fmtDateTime } from "@/lib/format";
import { Card } from "@/components/ui";

export const metadata = { title: "Registered" };

export default async function Done({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser(["player"]);
  const ev = await getEvent(Number((await params).id));
  if (!ev) notFound();
  const reg = await teamRegistration(ev.id, u.id);
  if (!reg) notFound();
  const wait = reg.status === "waitlist";
  return (
    <div className="mx-auto max-w-md py-8 text-center">
      {wait ? <Clock className="mx-auto size-14 text-accent" aria-hidden /> : <CheckCircle2 className="mx-auto size-14 text-accent" aria-hidden />}
      <h1 className="t-h1 mt-4">{wait ? "You're on the waitlist" : "You're in!"}</h1>
      <p className="mt-2 text-muted">{reg.team_name} {wait ? "is on the waitlist for" : "is registered for"} {ev.title}.</p>
      <Card className="mt-6 text-left">
        <p className="t-label">Starts</p><p className="font-semibold">{fmtDateTime(ev.starts_at)}</p>
        <p className="t-label mt-3">Where</p><p className="font-semibold">{ev.format === "LAN" ? `${ev.city} (LAN)` : "Online"}</p>
        <p className="mt-3 text-sm text-muted">{wait ? "If a team drops out, you'll get a notification." : "Your teammates have been notified. Check in 30 minutes before the start."}</p>
      </Card>
      <div className="mt-6 flex flex-col gap-2">
        <Link href="/home" className="btn btn-primary">Back to home</Link>
        <Link href={`/events/${ev.id}`} className="btn btn-ghost">View event</Link>
      </div>
    </div>
  );
}
