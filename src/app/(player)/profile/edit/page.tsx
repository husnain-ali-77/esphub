import { requireUser } from "@/lib/auth";
import { gamesOf } from "@/lib/data";
import { CITIES, DAYS, SLOTS, gameInfo, splitList } from "@/lib/games";
import { updateProfile } from "@/app/actions";
import { Field, Form, Submit } from "@/components/form";
import { Card, PageHeader } from "@/components/ui";

export const metadata = { title: "Edit profile" };

export default async function EditProfile() {
  const u = await requireUser(["player"]);
  const games = await gamesOf(u.id);
  const days = splitList(u.days), slots = splitList(u.slots), clips = u.clips.split("\n");
  return (
    <>
      <PageHeader title="Edit profile" back="/profile" />
      <Form action={updateProfile} className="max-w-2xl space-y-6">
        <Card>
          <h2 className="t-h2 mb-4">About you</h2>
          <Field name="name" label="Display name" defaultValue={u.name} required />
          <Field name="city" label="City" as="select" options={["", ...CITIES]} defaultValue={u.city} />
          <Field name="bio" label="Bio" as="textarea" defaultValue={u.bio} placeholder="What kind of team are you looking for?" />
          <Field name="contact" label="Contact (Discord / WhatsApp)" defaultValue={u.contact} hint="Only players you connect with can see this." className="mb-0" />
        </Card>
        {games.map((g) => {
          const info = gameInfo(g.game);
          return (
            <Card key={g.game}>
              <h2 className="t-h2 mb-4">{g.game}</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field name={`ign_${g.game}`} label="In-game name" defaultValue={g.ign} className="" />
                <Field name={`rank_${g.game}`} label="Rank" as="select" options={info.ranks} defaultValue={g.rank} className="" />
                <Field name={`role_${g.game}`} label="Role" as="select" options={info.roles} defaultValue={g.role} className="" />
              </div>
            </Card>
          );
        })}
        <Card>
          <h2 className="t-h2 mb-4">Availability</h2>
          <div className="mb-4 flex flex-wrap gap-2">{DAYS.map((d) => <label key={d} className="chip relative"><input type="checkbox" name="days" value={d} defaultChecked={days.includes(d)} />{d}</label>)}</div>
          <div className="grid gap-2 sm:grid-cols-2">{SLOTS.map((s) => <label key={s.key} className="chip relative justify-between rounded-xl! py-3"><input type="checkbox" name="slots" value={s.key} defaultChecked={slots.includes(s.key)} /><span>{s.label}</span><span className="text-xs font-normal text-muted">{s.time}</span></label>)}</div>
        </Card>
        <Card>
          <h2 className="t-h2 mb-4">Clips</h2>
          {[1, 2, 3].map((i) => <input key={i} name={`clip${i}`} type="url" defaultValue={clips[i - 1] ?? ""} className="field mb-3" placeholder={`Clip link ${i}`} />)}
        </Card>
        <div className="flex gap-3"><Submit className="btn btn-primary flex-1">Save changes</Submit></div>
      </Form>
    </>
  );
}
