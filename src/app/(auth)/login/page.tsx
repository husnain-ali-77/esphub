import Link from "next/link";
import { Clock } from "lucide-react";
import { demoLogin, login } from "@/app/actions";
import { Field, Form, Submit } from "@/components/form";
import { PendingButton } from "@/components/PendingButton";

export const metadata = { title: "Log in" };

const DEMOS = [
  { email: "husnain@esphub.pk", label: "Player", who: "Husnain · captain of Team Alpha" },
  { email: "society@fast.edu.pk", label: "Organizer", who: "FAST Gaming Society" },
  { email: "admin@esphub.pk", label: "Admin", who: "EspHub admin team" },
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  const expired = (await searchParams).expired === "1";
  return (
    <>
      {expired && (
        <p role="status" className="mb-6 flex items-start gap-2 rounded-xl border border-line bg-raised px-3 py-2.5 text-sm">
          <Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />Your session expired. Please log in again to continue.
        </p>
      )}
      <h1 className="t-h1">Welcome back</h1>
      <p className="mt-1 mb-6 text-muted">Log in to find teammates and join events.</p>
      <Form action={login}>
        <Field name="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" />
        <Field name="password" label="Password" type="password" autoComplete="current-password" />
        <Submit>Log in</Submit>
      </Form>
      <p className="mt-4 text-center text-sm text-muted">New here? <Link href="/signup" className="font-semibold text-accent">Create an account</Link></p>

      <div className="mt-8 rounded-2xl border border-line bg-card p-4">
        <p className="t-label">Try a demo account</p>
        <p className="mt-1 mb-3 text-sm text-muted">One tap, no password needed. (Password is <code>esphub123</code> if you type it.)</p>
        <div className="grid gap-2">
          {DEMOS.map((d) => (
            <form key={d.email} action={demoLogin.bind(null, d.email)}>
              <PendingButton className="flex w-full items-center justify-between rounded-xl border border-line bg-bg px-3 py-2.5 text-left hover:border-accent">
                <span><span className="block text-sm font-semibold">{d.label}</span><span className="block text-xs text-muted">{d.who}</span></span>
                <span className="text-sm text-accent">Enter →</span>
              </PendingButton>
            </form>
          ))}
        </div>
      </div>
    </>
  );
}
