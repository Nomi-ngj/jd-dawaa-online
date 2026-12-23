import { requireAdmin } from "@/lib/auth";
import { listMessages } from "@/lib/queries";
import { Card, PageTitle, fmtDate } from "../../ui";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireAdmin();
  const list = await listMessages();
  return (
    <>
      <PageTitle title="Messages & subscribers" sub={`${list.length} total`} />
      {list.length ? (
        <Card className="divide-y divide-ink-100">
          {list.map((m) => (
            <div key={m.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{m.kind === "newsletter" ? "WhatsApp subscriber" : m.name}</p>
                <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600">{m.kind}</span>
              </div>
              <p className="text-sm text-ink-500">{[m.phone, m.email].filter(Boolean).join(" • ")} • {fmtDate(m.createdAt)}</p>
              {m.kind !== "newsletter" ? <p className="mt-2 whitespace-pre-wrap text-sm">{m.message}</p> : null}
            </div>
          ))}
        </Card>
      ) : (
        <Card className="p-10 text-center text-ink-500">No messages yet.</Card>
      )}
    </>
  );
}
