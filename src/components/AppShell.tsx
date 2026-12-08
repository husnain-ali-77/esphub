import type { User } from "@/lib/auth";
import { unreadCount } from "@/lib/data";
import { logout } from "@/app/actions";
import { LogOut } from "lucide-react";
import { Avatar, Badge, Logo } from "./ui";
import { IconLink, NavLink, type IconName } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";
import Link from "next/link";
import { PendingButton } from "@/components/PendingButton";

type Item = { href: string; label: string; icon: IconName; exact?: boolean };

const PLAYER: Item[] = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/players", label: "Players", icon: "players" },
  { href: "/events", label: "Events", icon: "events" },
  { href: "/team", label: "Team", icon: "team" },
  { href: "/news", label: "News", icon: "news" },
];
const ORG: Item[] = [
  { href: "/org", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/org/events/new", label: "Create event", icon: "new" },
  { href: "/org/news", label: "News", icon: "news" },
  { href: "/settings", label: "Settings", icon: "settings" },
];
const ADMIN: Item[] = [
  { href: "/admin", label: "Applications", icon: "shield", exact: true },
  { href: "/admin/reports", label: "Reports", icon: "flag" },
  { href: "/admin/news", label: "Post news", icon: "news" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export async function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const unread = await unreadCount(user.id);

  if (user.role === "player") {
    return (
      <div className="min-h-dvh pb-20 md:pb-0">
        <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
            <Logo href="/home" />
            <nav className="ml-6 hidden gap-1 md:flex" aria-label="Main">
              {PLAYER.map((i) => <NavLink key={i.href} {...i} variant="top" />)}
            </nav>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
              <IconLink href="/notifications" icon="bell" label="Notifications" badge={unread} />
              <IconLink href="/settings" icon="settings" label="Settings" />
              <Link href="/profile" aria-label="My profile" className="ml-1 hidden md:block"><Avatar name={user.name} size="sm" /></Link>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</main>
        <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-bg/95 backdrop-blur md:hidden" aria-label="Main">
          {[...PLAYER.slice(0, 4), { href: "/profile", label: "Profile", icon: "profile" as IconName }].map((i) => <NavLink key={i.href} {...i} variant="bottom" />)}
        </nav>
      </div>
    );
  }

  const items = user.role === "admin" ? ADMIN : ORG;
  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-card p-4 md:flex">
        <Logo href={items[0].href} />
        <div className="mt-2 mb-6 pl-10"><Badge tone={user.role === "admin" ? "danger" : "accent"}>{user.role === "admin" ? "Admin" : "Organizer"}</Badge></div>
        <nav className="flex flex-col gap-1" aria-label="Main">
          {items.map((i) => <NavLink key={i.href} {...i} variant="side" />)}
          <NavLink href="/notifications" label="Notifications" icon="bell" variant="side" badge={unread} />
        </nav>
        <div className="mt-auto border-t border-line pt-4">
          <div className="mb-3 flex items-center gap-3">
            <Avatar name={user.name} size="sm" />
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p></div>
          </div>
          <div className="flex gap-2">
            <ThemeToggle />
            <form action={logout} className="flex-1"><PendingButton className="btn btn-ghost btn-sm w-full justify-start text-muted"><LogOut className="size-4" aria-hidden />Log out</PendingButton></form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur md:hidden">
          <div className="flex h-14 items-center gap-2 px-4">
            <Logo href={items[0].href} small />
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
              <IconLink href="/notifications" icon="bell" label="Notifications" badge={unread} />
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Main">
            {items.map((i) => <NavLink key={i.href} {...i} variant="top" />)}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
