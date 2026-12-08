import { requireUser } from "@/lib/auth";
import { ExternalLink, MapPin } from "lucide-react";
import { applications } from "@/lib/data";
import { q } from "@/lib/db";
import { ago } from "@/lib/format";
import { reviewOrganizer } from "@/app/actions";
import { Avatar, Badge, Card, Empty, PageHeader, Tabs } from "@/components/ui";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { PendingButton } from "@/components/PendingButton";

export const metadata = { title: "Organizer applications" };
const TABS = ["pending", "approved", "rejected"] as const;
const REASONS = ["Not enough proof of past events", "Links don't work", "Looks like a duplicate account", "Other"];

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireUser(["admin"]);
  const sp = await searchParams;
  const tab = TABS.includes(sp.tab as (typeof TABS)[number]) ? (sp.tab as (typeof TABS)[number]) : "pending";
  const list = await applications(tab);
  const counts = Object.fromEntries((await q<{ org_status: string; n: number }>(`SELECT org_status, count(*)::int AS n FROM users WHERE role = 'organizer' GROUP BY org_status`)).map((r) => [r.org_status, r.n]));

  return (
    <>
      <PageHeader title="Organizer applications" sub="Check each organizer before they can publish events." />
      <Tabs active={`/admin${tab === "pending" ? "" : `?tab=${tab}`}`} items={TABS.map((t) => ({ href: `/admin${t === "pending" ? "" : `?tab=${t}`}`, label: t[0].toUpperCase() + t.slice(1), count: counts[t] ?? 0 }))} />
      {list.length === 0 ? <Empty title={tab === "pending" ? "No applications waiting" : `No ${tab} organizers`}>{tab === "pending" ? "You're all caught up." : null}</Empty> : (
        <div className="stagger grid gap-4">
          {list.map((o) => (
            <Card key={o.id}>
              <div className="flex items-start gap-3">
                <Avatar name={o.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h2 className="t-h2">{o.name}</h2>{tab !== "pending" && <Badge tone={tab === "approved" ? "accent" : "danger"}>{tab}</Badge>}</div>
                  <p className="text-sm text-muted">{o.email}{o.city && <> · <MapPin className="inline size-3.5" aria-hidden /> {o.city}</>} · applied {ago(o.created_at)}</p>
                </div>
              </div>
              {o.org_note && <p className="mt-3 rounded-xl bg-bg px-3 py-2.5 text-sm">{o.org_note}</p>}
              {o.org_links && <p className="mt-2 flex items-center gap-1.5 text-sm text-accent"><ExternalLink className="size-4" aria-hidden />{o.org_links}</p>}
              {tab === "rejected" && o.reject_reason && <p className="mt-2 text-sm text-muted">Reason: {o.reject_reason}</p>}

              {tab === "pending" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <form action={reviewOrganizer}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="decision" value="approve" /><PendingButton className="btn btn-primary btn-sm">Approve</PendingButton></form>
                  <details className="group">
                    <summary className="btn btn-secondary btn-sm cursor-pointer list-none">Ask for info</summary>
                    <form action={reviewOrganizer} className="mt-2 w-72 max-w-full space-y-2">
                      <input type="hidden" name="id" value={o.id} /><input type="hidden" name="decision" value="info" />
                      <textarea name="message" className="field min-h-20!" defaultValue="Please add photos or links from your past events." aria-label="Message to organizer" />
                      <PendingButton className="btn btn-secondary btn-sm">Send request</PendingButton>
                    </form>
                  </details>
                  <details>
                    <summary className="btn btn-danger btn-sm cursor-pointer list-none">Reject</summary>
                    <form action={reviewOrganizer} className="mt-2 w-72 max-w-full space-y-2">
                      <input type="hidden" name="id" value={o.id} /><input type="hidden" name="decision" value="reject" />
                      <fieldset className="space-y-1.5">
                        <legend className="mb-1 text-sm font-medium">Reason</legend>
                        {REASONS.map((r, i) => <label key={r} className="flex items-center gap-2 text-sm"><input type="radio" name="reason" value={r} defaultChecked={i === 0} className="accent-[var(--danger)]" />{r}</label>)}
                      </fieldset>
                      <textarea name="message" className="field min-h-16!" placeholder="Note for the organizer (optional)" aria-label="Note for the organizer" />
                      <ConfirmSubmit label="Reject application" className="btn btn-danger btn-sm" title={`Reject ${o.name}?`} message="They'll be told the reason you picked and won't be able to publish events. They can apply again later." confirmLabel="Reject" />
                    </form>
                  </details>
                </div>
              )}
              {tab === "rejected" && (
                <form action={reviewOrganizer} className="mt-4"><input type="hidden" name="id" value={o.id} /><input type="hidden" name="decision" value="approve" /><PendingButton className="btn btn-secondary btn-sm">Approve anyway</PendingButton></form>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
