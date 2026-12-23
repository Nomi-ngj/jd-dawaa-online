import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { emailMode } from "@/lib/email";
import { Card, PageTitle, fmtDate } from "../../ui";
import { EmailSettingsForm } from "../../SecurityForms";
import { emailConfig, masked } from "@/lib/secrets";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { cookies } from "next/headers";

/** Once real emails are sent, sign-in codes in the log are hidden (they are only for the customer). */
const hideCodes = (s: string) => s.replace(/\b\d{6}\b/g, "••••••");

export const metadata = { title: "Email" };

export default async function EmailsPage() {
  await requireAdmin();
  const db = await getDb();
  const rows = (await db.execute("SELECT * FROM email_outbox ORDER BY id DESC LIMIT 100")).rows;
  const mode = await emailMode();
  const cfg = await emailConfig();
  const me = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  return (
    <>
      <PageTitle title="Email" sub="How the store sends sign-in codes and password resets, and every email it sent" />
      <Card className="mb-6 p-6">
        <h2 className="mb-1 font-display text-xl font-semibold">Email settings</h2>
        <p className="mb-5 text-sm text-ink-500">
          Now sending with: <strong>{mode === "resend" ? "Resend" : mode === "smtp" ? "SMTP" : "nothing yet (emails are only kept below)"}</strong>
          {cfg.testTo ? <> • Testing: all emails go to <strong>{cfg.testTo}</strong></> : null}. Keys are saved in the database and never shown again in full.
        </p>
        <EmailSettingsForm adminEmail={me?.email ?? ""} c={{ mode: cfg.mode, from: cfg.from, keySaved: masked(cfg.resendKey), smtpHost: cfg.smtpHost, smtpPort: cfg.smtpPort, smtpUser: cfg.smtpUser, passSaved: cfg.smtpPass ? "yes" : "", testTo: cfg.testTo }} />
      </Card>
      <Card className="divide-y divide-ink-100">
        {rows.length ? (
          rows.map((r) => (
            <details key={String(r.id)} className="group p-4">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 text-sm">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.status === "sent" ? "bg-herb-50 text-herb-700" : r.status === "failed" ? "bg-brand-50 text-brand-600" : "bg-gold-100 text-gold-700"}`}>{String(r.status)}</span>
                <span className="flex-1 font-medium">{String(r.subject)}</span>
                <span className="text-ink-500">{String(r.to_email)} • {fmtDate(String(r.created_at))}</span>
              </summary>
              <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-ink-50 p-3 text-xs text-ink-700">{mode === "outbox" ? String(r.body) : hideCodes(String(r.body))}{r.error ? `\n\nError: ${String(r.error)}` : ""}</pre>
            </details>
          ))
        ) : (
          <p className="p-10 text-center text-ink-500">No emails yet.</p>
        )}
      </Card>
    </>
  );
}
