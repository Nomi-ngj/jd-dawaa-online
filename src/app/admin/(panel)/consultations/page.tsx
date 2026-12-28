import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/auth";
import { listConsultations } from "@/lib/queries";
import { Card, PageTitle, StatusPill, fmtDate } from "../../ui";
import { consultationStatusAction } from "../../actions";
import { AutoSubmitSelect } from "../../AutoSubmitSelect";
import { WhatsAppIcon } from "@/components/Icon";

export const metadata = { title: "Consultations" };

export default async function ConsultationsPage() {
  await requireAdmin();
  const brand = (await getSettings()).brand.name;
  const list = await listConsultations();
  return (
    <>
      <PageTitle title="Consultations" sub={`${list.length} request(s)`} />
      {list.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((c) => {
            const intl = c.phone.replace(/\D/g, "").replace(/^0/, "92");
            return (
              <Card key={c.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-ink-500">{c.phone} • {[c.age && `${c.age} yrs`, c.gender, c.city].filter(Boolean).join(" • ")}</p>
                  </div>
                  <form action={consultationStatusAction} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={c.id} />
                    <StatusPill status={c.status} />
                    <AutoSubmitSelect name="status" defaultValue={c.status} options={["New", "Contacted", "Closed"]} />
                  </form>
                </div>
                <p className="mt-3 text-sm"><strong>{c.concern}</strong></p>
                {c.description ? <p className="mt-1 whitespace-pre-wrap text-sm text-ink-600">{c.description}</p> : null}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
                  <span>Prefers {c.contactMethod}{c.preferredTime ? ` • ${c.preferredTime}` : ""} • {fmtDate(c.createdAt)}</span>
                  <a href={`https://wa.me/${intl}?text=${encodeURIComponent(`Assalam o Alaikum ${c.name}, this is ${brand} regarding your consultation request.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-whatsapp px-3 py-1.5 font-semibold text-whatsapp-ink"><WhatsAppIcon size={14} /> WhatsApp</a>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-10 text-center text-ink-500">No consultation requests yet.</Card>
      )}
    </>
  );
}
