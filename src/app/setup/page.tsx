import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/lib/auth";
import { Logo } from "@/components/ui";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SetupWizard } from "./SetupWizard";

export const metadata = { title: "Set up your profile" };

export default async function SetupPage() {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.role !== "player" || u.onboarded) redirect(homeFor(u));
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4">
      <header className="flex h-16 items-center"><Logo href="/setup" /><div className="ml-auto"><ThemeToggle /></div></header>
      <main className="flex-1 pb-16 pt-4">
        <SetupWizard name={u.name} city={u.city} />
      </main>
    </div>
  );
}
