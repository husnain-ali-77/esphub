import { LogOut } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { logout, updateSettings } from "@/app/actions";
import { Card, PageHeader } from "@/components/ui";
import { ThemeToggle } from "@/components/ThemeToggle";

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
              <button className="btn btn-primary mt-6">Save settings</button>
            </form>
          </Card>
        )}

        <Card>
          <h2 className="t-h2">Account</h2>
          <p className="mt-1 text-sm text-muted">Logged in as {u.email}</p>
          <form action={logout} className="mt-4"><button className="btn btn-danger"><LogOut className="size-4" aria-hidden />Log out</button></form>
        </Card>
      </div>
    </>
  );
}
