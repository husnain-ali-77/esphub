import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export default async function PlayerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["player"]);
  return <AppShell user={user}>{children}</AppShell>;
}
