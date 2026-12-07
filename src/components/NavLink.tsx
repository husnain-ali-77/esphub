"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, FilePlus2, Flag, Home, LayoutDashboard, Newspaper, Settings, ShieldCheck, User, Users, UsersRound } from "lucide-react";

const ICONS = { home: Home, players: Users, team: UsersRound, events: CalendarDays, news: Newspaper, profile: User, bell: Bell, settings: Settings, dashboard: LayoutDashboard, new: FilePlus2, flag: Flag, shield: ShieldCheck };
export type IconName = keyof typeof ICONS;

function isActive(path: string, href: string, exact?: boolean) {
  return exact ? path === href : path === href || path.startsWith(href + "/");
}

export function NavLink({ href, label, icon, variant, exact, badge }: { href: string; label: string; icon: IconName; variant: "top" | "bottom" | "side"; exact?: boolean; badge?: number }) {
  const path = usePathname();
  const active = isActive(path, href, exact);
  const Icon = ICONS[icon];
  const dot = badge ? <span className="absolute -right-1.5 -top-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white">{badge > 9 ? "9+" : badge}</span> : null;
  if (variant === "bottom")
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={`flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium ${active ? "text-accent" : "text-muted"}`}>
        <span className="relative"><Icon className="size-5" aria-hidden />{dot}</span>{label}
      </Link>
    );
  if (variant === "side")
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active ? "bg-accent-subtle text-accent" : "text-muted hover:bg-raised hover:text-fg"}`}>
        <Icon className="size-[18px]" aria-hidden />{label}{badge ? <span className="ml-auto rounded-full bg-danger px-1.5 text-xs font-bold text-white">{badge}</span> : null}
      </Link>
    );
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`relative rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-raised text-fg" : "text-muted hover:text-fg"}`}>
      {label}{dot}
    </Link>
  );
}

export function IconLink({ href, icon, label, badge }: { href: string; icon: IconName; label: string; badge?: number }) {
  const path = usePathname();
  const Icon = ICONS[icon];
  return (
    <Link href={href} aria-label={badge ? `${label}, ${badge} new` : label} className={`relative grid size-9 place-items-center rounded-lg hover:bg-raised ${isActive(path, href) ? "text-accent" : "text-muted"}`}>
      <Icon className="size-5" aria-hidden />
      {badge ? <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white">{badge > 9 ? "9+" : badge}</span> : null}
    </Link>
  );
}
