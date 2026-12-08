import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarCheck2, Search, UsersRound } from "lucide-react";
import { currentUser, homeFor } from "@/lib/auth";
import { Logo } from "@/components/ui";
import { ThemeToggle } from "@/components/ThemeToggle";

const STEPS = [
  { icon: Search, title: "Find players who fit", text: "Filter by game, rank, role and city. See how many hours a week you're both free before you invite." },
  { icon: UsersRound, title: "Build your squad", text: "Send an invite with one tap. When they accept, they join your team and you can see each other's contact." },
  { icon: CalendarCheck2, title: "Join verified events", text: "Every organizer is checked by our team. See if your squad is eligible, then register in two steps." },
];

export default async function Landing() {
  const u = await currentUser();
  if (u) redirect(homeFor(u));
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4">
      <header className="flex h-16 items-center">
        <Logo />
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
        </div>
      </header>
      <main className="animate-page flex flex-1 flex-col justify-center py-10">
        <p className="t-label text-accent!">Esports in Pakistan</p>
        <h1 className="t-display mt-3 max-w-2xl md:text-5xl md:leading-[1.1]">Find your squad. Play real tournaments.</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">EspHub helps PUBG Mobile, Valorant, Free Fire and COD Mobile players find teammates and register for events from verified organizers.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/signup" className="btn btn-primary h-12 px-6">Get started</Link>
          <Link href="/login" className="btn btn-secondary h-12 px-6">I already have an account</Link>
        </div>
        <ol className="stagger mt-14 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="lift rounded-2xl border border-line bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-subtle text-accent"><s.icon className="size-5" aria-hidden /></span>
                <span className="text-sm text-muted">Step {i + 1}</span>
              </div>
              <h2 className="t-h2 mt-4">{s.title}</h2>
              <p className="mt-1.5 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </main>
      <footer className="py-6 text-sm text-muted">EspHub · CS3014 Applied HCI project · FAST NUCES Faisalabad</footer>
    </div>
  );
}
