import { requireAdmin } from "@/lib/auth";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { adminAccount, loadProxyMode } from "@/lib/secrets";
import { btnClass } from "@/components/ui";
import { Card, PageTitle } from "../../ui";
import { LoginChangeForm } from "../../SecurityForms";
import { Authenticator } from "../../AuthenticatorForms";
import { saveProxyAction, signOutEverywhereAction } from "../../security-actions";

export const metadata = { title: "Account & security" };

export default async function AccountPage() {
  await requireAdmin();
  const me = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  const totp = (await adminAccount(true))?.totp;
  const proxy = await loadProxyMode();
  return (
    <>
      <PageTitle title="Account & security" sub="Your admin sign-in and how the store protects itself" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-1 font-display text-xl font-semibold">Sign-in details</h2>
          <p className="mb-5 text-sm text-ink-500">The password is stored scrambled (hashed) in the database, so nobody can read it back, not even here.</p>
          <LoginChangeForm email={me?.email ?? ""} />
        </Card>
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-1 font-display text-xl font-semibold">Authenticator app <span className={`ms-1 rounded-full px-2.5 py-1 align-middle font-sans text-xs font-semibold ${totp ? "bg-herb-50 text-herb-700" : "bg-ink-100 text-ink-600"}`}>{totp ? "On" : "Off"}</span></h2>
            <p className="mb-4 text-sm text-ink-500">After the password, sign-in also asks for a 6-digit code from an app on your phone. A stolen password alone is then useless.</p>
            <Authenticator on={Boolean(totp)} left={totp?.backup.length ?? 0} />
          </Card>
          <Card className="p-6">
            <h2 className="mb-1 font-display text-xl font-semibold">Signed-in devices</h2>
            <p className="mb-4 text-sm text-ink-500">Lost a phone or used a shared computer? This signs out every device, including this one.</p>
            <form action={signOutEverywhereAction}><button className={btnClass("secondary", "md")}>Sign out on all devices</button></form>
          </Card>
          <Card className="p-6">
            <h2 className="mb-1 font-display text-xl font-semibold">How visitors reach this site</h2>
            <p className="mb-4 text-sm text-ink-500">Lets the store tell visitors apart when it limits repeated attempts. Automatic is right for this computer with Cloudflare Tunnel, nginx or Caddy on it.</p>
            <form action={saveProxyAction} className="space-y-3">
              <label className="block text-sm font-medium text-ink-700">
                Connection
                <select name="proxy" defaultValue={proxy} className="mt-1 h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm">
                  <option value="none">Automatic (recommended)</option>
                  <option value="cloudflare">Cloudflare in front of a rented server (orange cloud, no tunnel)</option>
                  <option value="proxy">A proxy on a different computer</option>
                </select>
              </label>
              <button className={btnClass("secondary", "md")}>Save</button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
