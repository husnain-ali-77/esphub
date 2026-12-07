"use client";

import { useState } from "react";
import { CalendarDays, MapPin, Trophy, Users, Wifi } from "lucide-react";
import { saveEvent } from "@/app/actions";
import { Field, Form, Submit } from "@/components/form";
import { CITIES, GAMES, gameInfo } from "@/lib/games";

type Values = { id?: number; title: string; game: string; starts_at: string; reg_closes: string; format: string; city: string; slots: string; team_size: string; min_rank: string; description: string; rules: string; prize: string };

export function EventForm({ initial, approved }: { initial: Values; approved: boolean }) {
  const [v, setV] = useState(initial);
  const info = gameInfo(v.game);
  const when = v.starts_at ? new Date(v.starts_at + ":00").toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "Date not set";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]" onChange={(e) => {
      const t = e.target as HTMLInputElement;
      if (t.name in v) setV((p) => ({ ...p, [t.name]: t.value, ...(t.name === "game" ? { team_size: String(gameInfo(t.value).teamSize), min_rank: "" } : {}) }));
    }}>
      <Form action={saveEvent} className="space-y-6">
        {v.id && <input type="hidden" name="id" value={v.id} />}
        <section className="rounded-2xl border border-line bg-card p-4 md:p-5">
          <h2 className="t-h2 mb-4">Basics</h2>
          <Field name="title" label="Event title" defaultValue={v.title} placeholder="e.g. FAST Campus Cup" required />
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field name="game" label="Game" as="select" options={GAMES.map((g) => g.name)} defaultValue={v.game} required />
            <Field name="prize" label="Prize" defaultValue={v.prize} placeholder="e.g. PKR 50,000" />
            <Field name="starts_at" label="Starts (Pakistan time)" type="datetime-local" defaultValue={v.starts_at} required />
            <Field name="reg_closes" label="Registration closes" type="datetime-local" defaultValue={v.reg_closes} hint="Leave empty for 24 hours before start" />
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-card p-4 md:p-5">
          <h2 className="t-h2 mb-4">Format and teams</h2>
          <fieldset className="mb-4">
            <legend className="mb-2 text-sm font-medium">Format</legend>
            <div className="flex gap-2">{["Online", "LAN"].map((f) => <label key={f} className="chip relative"><input type="radio" name="format" value={f} defaultChecked={v.format === f} />{f}</label>)}</div>
          </fieldset>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {v.format === "LAN" && <Field name="city" label="City" as="select" options={["", ...CITIES]} defaultValue={v.city} required />}
            <Field name="slots" label="Team slots" type="number" min={2} max={128} defaultValue={v.slots} required />
            <Field key={`ts-${v.game}`} name="team_size" label="Players per team" type="number" min={1} max={10} defaultValue={v.team_size} />
            <Field key={`mr-${v.game}`} name="min_rank" label="Minimum rank" as="select" options={[{ value: "", label: "No minimum" }, ...info.ranks.map((r, i) => ({ value: String(i), label: r }))]} defaultValue={v.min_rank} />
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-card p-4 md:p-5">
          <h2 className="t-h2 mb-4">Details</h2>
          <Field name="description" label="Description" as="textarea" defaultValue={v.description} placeholder="What should players know?" />
          <Field name="rules" label="Rules" as="textarea" defaultValue={v.rules} placeholder="Check-in time, match format, banned items…" hint="Required before publishing" className="mb-0" />
        </section>
        {!approved && <p className="rounded-xl bg-amber-500/10 px-3 py-2.5 text-sm">Your account is waiting for approval, so you can only save drafts for now.</p>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Submit className="btn btn-secondary flex-1" name="intent" value="draft">Save draft</Submit>
          {approved && <Submit className="btn btn-primary flex-1" name="intent" value="publish">Publish event</Submit>}
        </div>
      </Form>

      <aside className="lg:sticky lg:top-6 lg:h-fit">
        <p className="t-label mb-2">Preview</p>
        <div className="rounded-2xl border border-line bg-card p-4">
          <span className="rounded-full bg-accent-subtle px-2.5 py-0.5 text-xs font-semibold text-accent">{info.short}</span>
          <h3 className="t-h2 mt-2 break-words">{v.title || "Event title"}</h3>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            <li className="flex items-center gap-2"><CalendarDays className="size-4" aria-hidden />{when}</li>
            <li className="flex items-center gap-2">{v.format === "LAN" ? <MapPin className="size-4" aria-hidden /> : <Wifi className="size-4" aria-hidden />}{v.format === "LAN" ? v.city || "City not set" : "Online"}</li>
            <li className="flex items-center gap-2"><Users className="size-4" aria-hidden />{v.slots || 0} teams of {v.team_size}{v.min_rank ? ` · ${info.ranks[Number(v.min_rank)]}+` : ""}</li>
            {v.prize && <li className="flex items-center gap-2"><Trophy className="size-4" aria-hidden />{v.prize}</li>}
          </ul>
          {v.description && <p className="mt-3 line-clamp-4 text-sm">{v.description}</p>}
        </div>
        <p className="mt-2 text-xs text-muted">This is how players see your event in the list.</p>
      </aside>
    </div>
  );
}
