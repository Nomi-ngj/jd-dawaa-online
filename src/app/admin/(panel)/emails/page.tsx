import { getDb } from "@/lib/db";
import { emailMode } from "@/lib/email";
import { Card, PageTitle, fmtDate } from "../../ui";

/** Once real emails are sent, sign-in codes in the log are hidden (they are only for the customer). */
const hideCodes = (s: string) => s.replace(/\b\d{6}\b/g, "••••••");

export const metadata = { title: "Email log" };

export default async function EmailsPage() {
  const db = await getDb();
  const rows = (await db.execute("SELECT * FROM email_outbox ORDER BY id DESC LIMIT 100")).rows;
  const mode = emailMode();
  return (
    <>
      <PageTitle title="Email log" sub="Verification and password-reset emails sent by the store" />
      <Card className="mb-6 p-5 text-sm">
        <p>
          Sending mode: <strong>{mode === "resend" ? "Resend" : mode === "smtp" ? "SMTP" : "Not connected (outbox only)"}</strong>
          {process.env.EMAIL_TEST_TO ? <> • Testing: all emails go to <strong>{process.env.EMAIL_TEST_TO}</strong></> : null}
        </p>
        {mode === "outbox" ? <p className="mt-1 text-ink-500">No email service is set up yet, so emails are only saved here. Add RESEND_API_KEY (or SMTP settings) to .env to send real emails.</p> : null}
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
