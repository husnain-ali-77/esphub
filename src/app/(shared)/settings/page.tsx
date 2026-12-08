import { LogOut } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { logout, resetDemo, updateSettings } from "@/app/actions";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { Card, PageHeader } from "@/components/ui";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PendingButton } from "@/components/PendingButton";

export const metadata = { title: "Settings" };

export default async function Settings() {
  const u = await requireUser();
  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-2xl space-y-6">
        <Card>
          <h2 className="t-h2">Appearance</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Dark mode is the default. Your choice is saved on this device.</p>
          <ThemeToggle withLabel />
        </Card>

        {u.role === "player" && (
          <Card>
            <form action={updateSettings}>
              <h2 className="t-h2">Privacy</h2>
              <fieldset className="mt-4">
                <legend className="mb-2 text-sm font-medium">Who can invite me</legend>
                <div className="flex flex-wrap gap-2">
                  {[["everyone", "Everyone"], ["city", "Players in my city"], ["nobody", "Nobody"]].map(([v, l]) => (
                    <label key={v} className="chip relative"><input type="radio" name="who_can_invite" value={v} defaultChecked={u.who_can_invite === v} />{l}</label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-5">
                <legend className="mb-2 text-sm font-medium">Show my profile in Find Players</legend>
                <div className="flex flex-wrap gap-2">
                  {[["everyone", "Yes, show me"], ["hidden", "Hide me"]].map(([v, l]) => (
                    <label key={v} className="chip relative"><input type="radio" name="visibility" value={v} defaultChecked={u.visibility === v} />{l}</label>
                  ))}
                </div>
              </fieldset>
              <PendingButton className="btn btn-primary mt-6">Save settings</PendingButton>
            </form>
          </Card>
        )}

        {u.role === "admin" && (
          <Card>
            <h2 className="t-h2">Demo data</h2>
            <p className="mt-1 text-sm text-muted">Put every account, team, event, invite, application and report back to the starting sample data. Use this before a demo.</p>
            <form action={resetDemo} className="mt-4">
              <ConfirmSubmit label="Reset demo data" title="Reset all demo data?" confirmLabel="Reset everything"
                message="Everything people have added or changed (new accounts, teams, events, invites and decisions) will be deleted and the sample data loaded again. This can't be undone." />
            </form>
          </Card>
        )}

        <Card>
          <h2 className="t-h2">Account</h2>
          <p className="mt-1 text-sm text-muted">Logged in as {u.email}</p>
          <form action={logout} className="mt-4"><PendingButton className="btn btn-danger"><LogOut className="size-4" aria-hidden />Log out</PendingButton></form>
        </Card>
      </div>
    </>
  );
}
