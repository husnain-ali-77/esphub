import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { EventForm } from "../../EventForm";

export const metadata = { title: "Create event" };

export default async function NewEvent() {
  const u = await requireUser(["organizer"]);
  return (
    <>
      <PageHeader title="Create an event" back="/org" sub="Fill in the details. You can save a draft and publish later." />
      <EventForm approved={u.org_status === "approved"} initial={{ title: "", game: "PUBG Mobile", starts_at: "", reg_closes: "", format: "Online", city: u.city, slots: "16", team_size: "4", min_rank: "", description: "", rules: "", prize: "" }} />
    </>
  );
}
