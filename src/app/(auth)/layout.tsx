import { redirect } from "next/navigation";
import { currentUser, homeFor } from "@/lib/auth";
import { Logo } from "@/components/ui";
import { ThemeToggle } from "@/components/ThemeToggle";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  if (u) redirect(homeFor(u));
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4">
      <header className="flex h-16 items-center"><Logo /><div className="ml-auto"><ThemeToggle /></div></header>
      <main className="flex flex-1 flex-col justify-center pb-16">{children}</main>
    </div>
  );
}
