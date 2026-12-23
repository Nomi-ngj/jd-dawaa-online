import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getLanguages, progress, type Language } from "@/lib/i18n/server";
import { HEADING_FONTS, BODY_FONTS } from "@/lib/site-settings";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { deleteLanguage, importLanguage, saveLanguage, toggleLanguage } from "../../i18n-actions";
import { DeleteButton } from "../../DeleteButton";

export const metadata = { title: "Languages" };

const FONTS = [...new Set(["Noto Nastaliq Urdu", "Noto Naskh Arabic", "Amiri", ...HEADING_FONTS, ...BODY_FONTS])];

function LangForm({ l }: { l?: Language }) {
  return (
    <form action={saveLanguage} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {l ? <input type="hidden" name="code" value={l.code} /> : (
        <>
          <input type="hidden" name="new" value="1" />
          <label className="block"><span className="label">Code</span><input name="code" required placeholder="ar" className="input" /></label>
        </>
      )}
      <label className="block"><span className="label">Name</span><input name="name" required defaultValue={l?.name} placeholder="العربية" className="input" /></label>
      <label className="block"><span className="label">Direction</span>
        <select name="dir" defaultValue={l?.dir ?? "ltr"} className="input"><option value="ltr">Left to right</option><option value="rtl">Right to left</option></select>
      </label>
      {(["heading", "body"] as const).map((k) => (
        <label key={k} className="block"><span className="label">{k === "heading" ? "Heading font" : "Text font"}</span>
          <select name={k} defaultValue={(k === "heading" ? l?.headingFont : l?.bodyFont) ?? ""} className="input">
            <option value="">Same as theme</option>
            {FONTS.map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
      ))}
      {l && !l.isDefault ? <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_default" className="h-4 w-4" /> Make default</label> : null}
      {!l ? <label className="block sm:col-span-2"><span className="label">Filled JSON file (optional)</span><input type="file" name="json" accept=".json,application/json" className="mt-2 block text-sm" /></label> : null}
      <button className="h-11 rounded-xl bg-ink-800 px-5 text-sm font-semibold text-white">{l ? "Save" : "Add language"}</button>
    </form>
  );
}

export default async function LanguagesPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  await requireAdmin();
  const { note } = await searchParams;
  const langs = await getLanguages();
  const prog = Object.fromEntries(await Promise.all(langs.map(async (l) => [l.code, await progress(l.code)] as const)));
  return (
    <>
      <PageTitle title="Languages" sub="A language can be turned on when all its texts are translated. Turning it on or off changes the website at once." />
      <Note note={note} />
      <div className="space-y-5">
        {langs.map((l) => {
          const p = prog[l.code];
          const pct = Math.floor((100 * p.done) / Math.max(1, p.total));
          return (
            <section key={l.code + l.enabled + l.isDefault} className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-display text-xl font-semibold">{l.name} <span className="text-ink-400">({l.code})</span> <span className="text-sm font-normal text-ink-500">{l.isDefault ? "· default" : l.enabled ? "· on" : "· off"}{l.dir === "rtl" ? " · right to left" : ""}</span></h2>
                <span className="flex flex-wrap gap-4 text-sm">
                  <span>{p.done} of {p.total} texts</span>
                  <Link className="font-semibold text-herb-600 underline" href={`/admin/translations?lang=${l.code}`}>Translate</Link>
                  <a className="underline" href={`/admin/export?lang=${l.code}`} download>Download JSON</a>
                  <a className="underline" href={`/${l.code}`} target="_blank">Preview</a>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-ink-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${l.name} translated`}>
                  <div className="h-full bg-herb-500" style={{ width: `${pct}%` }} />
                </div>
                <b>{pct}%</b>
                {!l.isDefault ? (
                  <form action={toggleLanguage}>
                    <input type="hidden" name="code" value={l.code} />
                    <button disabled={!l.enabled && p.done < p.total} className={`h-10 rounded-xl px-4 text-sm font-semibold disabled:opacity-40 ${l.enabled ? "border border-ink-300" : "bg-herb-500 text-white"}`}>{l.enabled ? "Turn off" : "Turn on"}</button>
                  </form>
                ) : null}
              </div>
              {!l.enabled && p.done < p.total ? <p className="text-sm text-ink-500">Fill the other {p.total - p.done} texts to turn this language on.</p> : null}
              {l.enabled && !l.isDefault && p.done < p.total ? <p className="text-sm text-brand-600">{p.total - p.done} new texts need a translation. They show in the default language until then.</p> : null}
              <LangForm l={l} />
              <form action={importLanguage} className="flex flex-wrap items-center gap-3 border-t border-ink-100 pt-4 text-sm">
                <input type="hidden" name="code" value={l.code} />
                <span className="font-medium">Import JSON</span>
                <input type="file" name="json" required accept=".json,application/json" aria-label={`JSON file for ${l.name}`} />
                <button className="h-9 rounded-lg border border-ink-300 px-3 font-semibold">Import</button>
                <span className="text-ink-500">Replaces the texts in the file. Empty values are skipped.</span>
              </form>
              {!l.isDefault && l.code !== "en" ? (
                <form action={deleteLanguage}>
                  <input type="hidden" name="code" value={l.code} />
                  <DeleteButton label="Delete language" confirm={`Delete ${l.name} and all its translations?`} />
                </form>
              ) : null}
            </section>
          );
        })}
        <section className="rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="mb-1 font-display text-xl font-semibold">Add a language</h2>
          <ol className="mb-5 list-decimal space-y-1 ps-5 text-sm text-ink-600">
            <li><b>Type the texts:</b> leave the file empty. After you press Add, translate each text under Translations.</li>
            <li><b>Use a file:</b> download the <a className="underline" href="/admin/export?lang=template" download>empty JSON</a> or the <a className="underline" href="/admin/export?lang=en" download>English JSON</a>, fill in the values, choose the file below and press Add.</li>
          </ol>
          <LangForm />
        </section>
      </div>
    </>
  );
}
