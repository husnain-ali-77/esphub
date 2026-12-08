import { requireUser } from "@/lib/auth";
import { reports } from "@/lib/data";
import { q } from "@/lib/db";
import { ago } from "@/lib/format";
import { setReport } from "@/app/actions";
import { Badge, Empty, PageHeader, Tabs } from "@/components/ui";
import { PendingButton } from "@/components/PendingButton";

export const metadata = { title: "Reports" };
const TABS = ["open", "reviewed", "dismissed"] as const;

export default async function Reports({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireUser(["admin"]);
  const sp = await searchParams;
  const tab = TABS.includes(sp.tab as (typeof TABS)[number]) ? (sp.tab as (typeof TABS)[number]) : "open";
  const list = await reports(tab);
  const counts = Object.fromEntries((await q<{ status: string; n: number }>(`SELECT status, count(*)::int AS n FROM reports GROUP BY status`)).map((r) => [r.status, r.n]));
  const href = (t: string) => `/admin/reports${t === "open" ? "" : `?tab=${t}`}`;

  return (
    <>
      <PageHeader title="Reports" sub="Content players have flagged. Highest risk first." />
      <Tabs active={href(tab)} items={TABS.map((t) => ({ href: href(t), label: t[0].toUpperCase() + t.slice(1), count: counts[t] ?? 0 }))} />
      {list.length === 0 ? <Empty title={tab === "open" ? "No open reports" : `Nothing ${tab} yet`} /> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted"><tr><th className="px-4 py-3 font-medium">Item</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Reports</th><th className="px-4 py-3 font-medium">Risk</th>{tab === "open" && <th className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>}</tr></thead>
            <tbody className="stagger divide-y divide-line">
              {list.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-semibold">{r.item}<p className="text-xs font-normal text-muted">{ago(r.created_at)}</p></td>
                  <td className="px-4 py-3">{r.type}</td>
                  <td className="px-4 py-3">{r.reporters}</td>
                  <td className="px-4 py-3"><Badge tone={r.risk === "High" ? "danger" : r.risk === "Medium" ? "warn" : "neutral"}>{r.risk}</Badge></td>
                  {tab === "open" && (
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <form action={setReport}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="dismissed" /><PendingButton className="btn btn-ghost btn-sm">Dismiss</PendingButton></form>
                        <form action={setReport}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="reviewed" /><PendingButton className="btn btn-primary btn-sm">Mark reviewed</PendingButton></form>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
