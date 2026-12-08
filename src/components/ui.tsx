import Link from "next/link";
import { initial } from "@/lib/format";

export function Logo({ href = "/", small }: { href?: string; small?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-bold" aria-label="EspHub home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" className={small ? "h-7 w-auto" : "h-8 w-auto"} />
      <span className={small ? "text-base" : "text-lg"}>EspHub</span>
    </Link>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-card p-4 md:p-5 ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "accent" | "danger" | "warn" }) {
  const cls = {
    neutral: "bg-raised text-muted",
    accent: "bg-accent-subtle text-accent",
    danger: "bg-danger/10 text-danger",
    warn: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const s = { sm: "size-8 text-xs", md: "size-11 text-sm", lg: "size-16 text-xl" }[size];
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-accent-subtle font-bold text-accent ${s}`}>{initial(name)}</span>;
}

export function PageHeader({ title, sub, back, action }: { title: string; sub?: React.ReactNode; back?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        {back && <Link href={back} className="mb-2 inline-block text-sm text-muted hover:text-fg">← Back</Link>}
        <h1 className="t-h1">{title}</h1>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <Card>
      <p className="t-label">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
    </Card>
  );
}

export function Meter({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={value} aria-valuemax={max} aria-valuemin={0}>
      <div className={`meter-fill h-full rounded-full ${pct >= 100 ? "bg-danger" : "bg-accent"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Tabs({ items, active }: { items: { href: string; label: string; count?: number }[]; active: string }) {
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
      {items.map((t) => (
        <Link key={t.href} href={t.href} role="tab" aria-selected={active === t.href}
          className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${active === t.href ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg"}`}>
          {t.label}{t.count !== undefined && <span className="ml-1.5 rounded-full bg-raised px-1.5 text-xs">{t.count}</span>}
        </Link>
      ))}
    </div>
  );
}
