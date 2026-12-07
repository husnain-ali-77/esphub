import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getEvent } from "@/lib/data";
import { toLocalInput } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { EventForm } from "../../../EventForm";

export const metadata = { title: "Edit event" };

export default async function EditEvent({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser(["organizer"]);
  const ev = await getEvent(Number((await params).id));
  if (!ev || ev.organizer_id !== u.id) notFound();
  return (
    <>
      <PageHeader title={`Edit ${ev.title}`} back={`/org/events/${ev.id}`} sub={ev.status === "open" ? "Players registered for this event are notified if you change the start time." : "This event is a draft."} />
      <EventForm approved={u.org_status === "approved"} initial={{
        id: ev.id, title: ev.title, game: ev.game, starts_at: toLocalInput(ev.starts_at), reg_closes: ev.reg_closes ? toLocalInput(ev.reg_closes) : "", format: ev.format, city: ev.city,
        slots: String(ev.slots), team_size: String(ev.team_size), min_rank: ev.min_rank_value === null ? "" : String(ev.min_rank_value), description: ev.description, rules: ev.rules, prize: ev.prize,
      }} />
    </>
  );
}
