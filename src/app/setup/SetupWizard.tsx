"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { saveSetup } from "@/app/actions";
import { Form, Submit } from "@/components/form";
import { CITIES, DAYS, GAMES, SLOTS } from "@/lib/games";

const STEPS = ["Games", "Rank & role", "Availability", "Clips"];

export function SetupWizard({ name, city }: { name: string; city: string }) {
  const [step, setStep] = useState(0);
  const [games, setGames] = useState<string[]>([]);
  const [main, setMain] = useState("");
  const [details, setDetails] = useState<Record<string, { rank: string; role: string }>>({});
  const [days, setDays] = useState<string[]>(["Fri", "Sat"]);
  const [slots, setSlots] = useState<string[]>(["evening"]);
  const [error, setError] = useState("");

  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function next() {
    setError("");
    if (step === 0 && !games.length) return setError("Pick at least one game.");
    if (step === 1) {
      const missing = games.find((g) => !details[g]?.rank || !details[g]?.role);
      if (missing) return setError(`Choose your rank and main role for ${missing}.`);
    }
    if (step === 2 && (!days.length || !slots.length)) return setError("Pick at least one day and one time.");
    setStep(step + 1);
  }

  const mainGame = main && games.includes(main) ? main : games[0] ?? "";

  return (
    <>
      <p className="text-sm text-muted">Hi {name} 👋 Step {step + 1} of {STEPS.length}</p>
      <ol className="mt-3 mb-6 flex gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? "bg-accent" : "bg-raised"}`} />
            <span className={`mt-1.5 block text-xs ${i === step ? "font-semibold text-fg" : "text-muted"}`}>{s}</span>
          </li>
        ))}
      </ol>

      <Form action={saveSetup}>
        {/* Step 1: games */}
        <section hidden={step !== 0}>
          <h1 className="t-h1">Which games do you play?</h1>
          <p className="mt-1 mb-5 text-muted">Pick all that apply. You can change this later.</p>
          <div className="grid grid-cols-2 gap-3">
            {GAMES.map((g) => {
              const on = games.includes(g.name);
              return (
                <label key={g.name} className={`relative cursor-pointer rounded-2xl border p-4 ${on ? "border-accent bg-accent-subtle" : "border-line bg-card"}`}>
                  <input type="checkbox" name="games" value={g.name} checked={on} onChange={() => toggle(games, setGames, g.name)} className="sr-only" />
                  {on && <Check className="absolute right-3 top-3 size-4 text-accent" aria-hidden />}
                  <span className="block font-semibold">{g.name}</span>
                  <span className="block text-sm text-muted">{g.genre}</span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Step 2: rank and role per game */}
        <section hidden={step !== 1}>
          <h1 className="t-h1">Your rank and role</h1>
          <p className="mt-1 mb-5 text-muted">Teams use this to see if you fit. Be honest — captains check.</p>
          {games.map((g) => {
            const info = GAMES.find((x) => x.name === g)!;
            return (
              <fieldset key={g} className="mb-4 rounded-2xl border border-line bg-card p-4">
                <legend className="sr-only">{g}</legend>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-semibold">{g}</span>
                  {games.length > 1 && (
                    <label className="flex items-center gap-2 text-sm text-muted">
                      <input type="radio" name="main" value={g} checked={mainGame === g} onChange={() => setMain(g)} className="accent-[var(--accent)]" /> Main game
                    </label>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="text-sm">In-game name
                    <input name={`ign_${g}`} className="field mt-1" placeholder="e.g. HusnainPK" />
                  </label>
                  <label className="text-sm">Rank
                    <select name={`rank_${g}`} className="field mt-1" value={details[g]?.rank ?? ""} onChange={(e) => setDetails({ ...details, [g]: { ...details[g], rank: e.target.value } })}>
                      <option value="">Choose</option>{info.ranks.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </label>
                  <label className="text-sm">Main role
                    <select name={`role_${g}`} className="field mt-1" value={details[g]?.role ?? ""} onChange={(e) => setDetails({ ...details, [g]: { ...details[g], role: e.target.value } })}>
                      <option value="">Choose</option>{info.roles.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </label>
                </div>
              </fieldset>
            );
          })}
          {games.length === 1 && <input type="hidden" name="main" value={games[0]} />}
        </section>

        {/* Step 3: availability */}
        <section hidden={step !== 2}>
          <h1 className="t-h1">When do you usually play?</h1>
          <p className="mt-1 mb-5 text-muted">We use this to show how many hours you share with other players.</p>
          <p className="mb-2 text-sm font-medium">Days</p>
          <div className="mb-5 flex flex-wrap gap-2">
            {DAYS.map((d) => <label key={d} className="chip relative"><input type="checkbox" name="days" value={d} checked={days.includes(d)} onChange={() => toggle(days, setDays, d)} />{d}</label>)}
          </div>
          <p className="mb-2 text-sm font-medium">Times (Pakistan time)</p>
          <div className="mb-5 grid gap-2 sm:grid-cols-2">
            {SLOTS.map((s) => (
              <label key={s.key} className="chip relative justify-between rounded-xl! py-3">
                <input type="checkbox" name="slots" value={s.key} checked={slots.includes(s.key)} onChange={() => toggle(slots, setSlots, s.key)} />
                <span>{s.label}</span><span className="text-xs font-normal text-muted">{s.time}</span>
              </label>
            ))}
          </div>
          <label className="block text-sm font-medium">City
            <select name="city" defaultValue={city} className="field mt-1.5">
              <option value="">Choose your city</option>{CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </section>

        {/* Step 4: clips */}
        <section hidden={step !== 3}>
          <h1 className="t-h1">Show your best plays</h1>
          <p className="mt-1 mb-5 text-muted">Optional. Add up to 3 links (YouTube, TikTok, Medal). Captains like to see clips.</p>
          {[1, 2, 3].map((i) => <input key={i} name={`clip${i}`} type="url" className="field mb-3" placeholder={`Clip link ${i}`} />)}
        </section>

        {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}

        <div className="mt-6 flex gap-3">
          {step > 0 && <button type="button" onClick={() => { setError(""); setStep(step - 1); }} className="btn btn-secondary flex-1">Back</button>}
          {step < STEPS.length - 1
            ? <button type="button" onClick={next} className="btn btn-primary flex-1">Next</button>
            : <Submit className="btn btn-primary flex-1">Finish setup</Submit>}
        </div>
      </Form>
    </>
  );
}
