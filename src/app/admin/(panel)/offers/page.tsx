import { requireAdmin } from "@/lib/auth";
import { listSubscribers } from "@/lib/subscribers";
import { btnClass } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Card, PageTitle, fmtDate } from "../../ui";
import { stopOffersAction } from "../../actions";

export const metadata = { title: "Offer emails" };

const REACH = "https://hpanel.hostinger.com/email-marketing";

export default async function OffersPage() {
  await requireAdmin();
  const list = await listSubscribers();
  const fresh = list.filter((s) => !s.downloadedAt).length;
  const steps = [
    <>Press <b>Download new people</b> on this page. A file is saved on your computer.</>,
    <>Open <a href={REACH} target="_blank" rel="noopener noreferrer" className="underline">Hostinger Reach</a>, go to <b>Audience → Contacts</b> and import that file.</>,
    <>Create a campaign in Reach, write your offer, send yourself a test, then send it.</>,
    <>If somebody asks you to stop, press <b>Remove</b> next to their email here, and unsubscribe them in Reach too.</>,
  ];
  return (
    <>
      <PageTitle title="Offer emails" sub={list.length ? `${list.length} ${list.length === 1 ? "person wants" : "people want"} your offers, ${fresh} new since your last download` : "Customers who tick the offers box at checkout, or sign up at the bottom of the website, appear here."} />
      <Card className="mb-6 p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold">Send an offer</h2>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm text-ink-600">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        <p className="mt-3 text-sm text-ink-500">Your Reach plan limits how many people and emails you can send each month. Check it before a big offer.</p>
        {list.length ? (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {fresh ? <a href="/admin/offers/export?new=1" download className={btnClass("primary")}><Icon name="mail" size={18} /> Download new people ({fresh})</a> : null}
            <a href="/admin/offers/export" download className={btnClass("secondary")}>Download everyone ({list.length})</a>
          </div>
        ) : null}
      </Card>
      {list.length ? (
        <Card className="divide-y divide-ink-100">
          {list.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
              <div className="min-w-0">
                <p className="font-medium [overflow-wrap:anywhere]">{s.email}</p>
                <p className="text-ink-500">{[`${s.firstName} ${s.lastName}`.trim(), s.source === "checkout" ? "Ticked the box at checkout" : "Signed up at the bottom of the website", fmtDate(s.createdAt)].filter(Boolean).join(", ")}</p>
              </div>
              <div className="flex items-center gap-3">
                {s.downloadedAt ? null : <span className="rounded-full bg-gold-100 px-2.5 py-1 text-xs font-semibold text-gold-700">New</span>}
                <form action={stopOffersAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="h-11 rounded-lg border border-ink-200 px-4 font-medium text-ink-600 hover:border-ink-400" aria-label={`Remove ${s.email}`}>Remove</button>
                </form>
              </div>
            </div>
          ))}
        </Card>
      ) : null}
    </>
  );
}
