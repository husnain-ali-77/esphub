"use client";

import Link from "next/link";
import { useState } from "react";
import { Gamepad2, Megaphone } from "lucide-react";
import { signup } from "@/app/actions";
import { Field, Form, Submit } from "@/components/form";
import { CITIES } from "@/lib/games";

export default function SignupPage() {
  const [role, setRole] = useState<"player" | "organizer">("player");
  return (
    <>
      <h1 className="t-h1">Create your account</h1>
      <p className="mt-1 mb-6 text-muted">It takes about a minute.</p>
      <Form action={signup}>
        <fieldset className="mb-5">
          <legend className="mb-2 text-sm font-medium">I want to</legend>
          <div className="grid grid-cols-2 gap-2">
            {([["player", "Play", "Find teammates and join events", Gamepad2], ["organizer", "Organize", "Run events for players", Megaphone]] as const).map(([v, t, d, Icon]) => (
              <label key={v} className={`relative cursor-pointer rounded-xl border p-3 ${role === v ? "border-accent bg-accent-subtle" : "border-line bg-card"}`}>
                <input type="radio" name="role" value={v} checked={role === v} onChange={() => setRole(v)} className="sr-only" />
                <Icon className={`size-5 ${role === v ? "text-accent" : "text-muted"}`} aria-hidden />
                <span className="mt-2 block font-semibold">{t}</span>
                <span className="block text-xs text-muted">{d}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field name="name" label={role === "organizer" ? "Organization name" : "Display name"} placeholder={role === "organizer" ? "e.g. FAST Gaming Society" : "e.g. Husnain"} autoComplete="nickname" />
        <Field name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" />
        <Field name="password" label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" />
        {role === "organizer" ? (
          <>
            <Field name="city" label="City" as="select" options={["", ...CITIES]} />
            <Field name="org_note" label="Tell us about your past events" as="textarea" placeholder="How many events have you run? How many players?" hint="An admin checks this before you can publish events." />
            <Field name="org_links" label="Proof links" placeholder="Instagram, Discord or a past event page" />
          </>
        ) : <Field name="city" label="City" as="select" options={["", ...CITIES]} hint="Used to find players near you" />}
        <Submit>{role === "organizer" ? "Apply as organizer" : "Continue"}</Submit>
      </Form>
      <p className="mt-4 text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-semibold text-accent">Log in</Link></p>
    </>
  );
}
