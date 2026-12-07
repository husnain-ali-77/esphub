import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export default async function OrgLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["organizer"]);
  return <AppShell user={user}>{children}</AppShell>;
}
