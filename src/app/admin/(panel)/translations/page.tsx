import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getDefaultLang, getLanguages, getTexts } from "@/lib/i18n/server";
import { allEntries } from "@/lib/i18n/registry";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { LoadJson } from "../../LoadJson";
import { importLanguage, saveTranslations } from "../../i18n-actions";

export const metadata = { title: "Translations" };

type SP = Promise<{ lang?: string; group?: string; note?: string; q?: string }>;

export default async function TranslationsPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const langs = await getLanguages();
  const def = (await getDefaultLang())!;
  const L = langs.find((l) => l.code === sp.lang) ?? langs.find((l) => !l.isDefault) ?? def;
  const isDef = L.code === def.code;
  const all = await allEntries();
  const own = await getTexts(L.code);
  const defTexts = await getTexts(def.code);
  const base = (key: string, b: string) => defTexts[key] || b;
  const groups = [...new Set(all.map((e) => e.group))];
  const missing = isDef ? [] : all.filter((e) => !own[e.key]);
  const q = (sp.q ?? "").trim().toLowerCase();
  const miss = !isDef && missing.length > 0 && sp.group === "missing";
  const group = miss || q ? "" : groups.includes(sp.group ?? "") ? sp.group! : groups[0];
  const rows = q ? all.filter((e) => e.key.includes(q) || e.base.toLowerCase().includes(q) || (own[e.key] ?? "").toLowerCase().includes(q)) : miss ? missing : all.filter((e) => e.group === group);
  const pct = all.length ? Math.floor(((all.length - missing.length) / all.length) * 100) : 100;
  const here = `/admin/translations?lang=${L.code}&group=${encodeURIComponent(miss ? "missing" : group)}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  return (
    <>
      <PageTitle title="Translations" sub="Keys stay in English. Write the translation beside each key. At 100% the language can be turned on." />
      <Note note={sp.note} />
      <div className="mb-5 flex flex-wrap gap-2">
        {langs.map((l) => (
          <Link key={l.code} href={`/admin/translations?lang=${l.code}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${l.code === L.code ? "bg-ink-800 text-white" : "border border-ink-200 bg-white"}`}>
            {l.name}{l.isDefault ? " (default)" : ""}
          </Link>
        ))}
      </div>
      {!isDef ? (
        <div className="mb-5 space-y-2 rounded-2xl border border-ink-200 bg-white p-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <b>{L.name}: {all.length - missing.length} of {all.length} texts translated ({pct}%)</b>
            <span>{missing.length ? `${missing.length} still missing` : L.enabled ? "All done." : <>All done. You can turn {L.name} on under <Link href="/admin/languages" className="underline">Languages</Link>.</>}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-ink-100"><div className="h-full bg-herb-500" style={{ width: `${pct}%` }} /></div>
        </div>
      ) : (
        <p className="mb-5 rounded-2xl border border-ink-200 bg-white p-4 text-sm text-ink-600">This is the default language. Change its words here; products and settings texts are changed where they are made (each row links there).</p>
      )}
      <form className="mb-4 flex gap-2" action="/admin/translations">
        <input type="hidden" name="lang" value={L.code} />
        <input name="q" defaultValue={sp.q} placeholder="Find a key or text…" className="input max-w-md" />
        <button className="h-11 rounded-xl border border-ink-300 bg-white px-4 text-sm font-semibold">Find</button>
      </form>
      <div className="mb-5 flex flex-wrap gap-2 text-sm">
        {missing.length ? (
          <Link href={`/admin/translations?lang=${L.code}&group=missing`} className={`rounded-lg border px-3 py-1.5 font-semibold ${miss ? "border-brand-500 bg-brand-500 text-white" : "border-brand-300 text-brand-600"}`}>Missing {missing.length}</Link>
        ) : null}
        {groups.map((g) => {
          const inG = all.filter((e) => e.group === g);
          return (
            <Link key={g} href={`/admin/translations?lang=${L.code}&group=${encodeURIComponent(g)}`} className={`rounded-lg border border-ink-200 px-3 py-1.5 ${!miss && !q && g === group ? "bg-ink-800 text-white" : "bg-white"}`}>
              {g}{!isDef ? ` ${inG.filter((e) => own[e.key]).length}/${inG.length}` : ""}
            </Link>
          );
        })}
      </div>
      <section className="mb-5 grid gap-5 rounded-2xl border border-ink-200 bg-white p-5 text-sm md:grid-cols-3">
        <div className="flex flex-col items-start gap-2">
          <a className="rounded-lg border border-ink-300 px-3 py-2 font-semibold" href={`/admin/export?lang=${L.code}`} download>Download JSON</a>
          {!isDef && missing.length ? <a className="rounded-lg border border-ink-300 px-3 py-2 font-semibold" href={`/admin/export?lang=${L.code}&missing=1`} download>Download only missing ({missing.length})</a> : null}
          <p className="text-ink-500">Saves all keys and {L.name} texts as a file. &ldquo;Only missing&rdquo; saves just the empty ones, to fill in and import back.</p>
        </div>
        <form action={importLanguage} className="flex flex-col items-start gap-2">
          <input type="hidden" name="code" value={L.code} />
          <input type="hidden" name="back" value={here} />
          <input type="file" name="json" required accept=".json,application/json" aria-label={`JSON file for ${L.name}`} className="max-w-full" />
          <button className="rounded-lg border border-ink-300 px-3 py-2 font-semibold">Import JSON</button>
          <p className="text-ink-500">Saves the whole file to {L.name} at once, replacing those keys. Empty values are skipped.</p>
        </form>
        <LoadJson form="tr" />
      </section>
      {!rows.length ? (
        <p className="rounded-2xl border border-ink-200 bg-white p-5">{miss ? `Nothing is missing. Every text has a ${L.name} translation.` : "No texts found."}</p>
      ) : (
        <form id="tr" action={saveTranslations} className="space-y-5 rounded-2xl border border-ink-200 bg-white p-5">
          <input type="hidden" name="lang" value={L.code} />
          <input type="hidden" name="back" value={here} />
          {rows.map((e) => {
            const locked = isDef && e.source !== "ui" && e.source !== "category" && e.source !== "content" && e.source !== "seo";
            const value = isDef ? own[e.key] || e.base : own[e.key] ?? "";
            const b = base(e.key, e.base);
            return (
              <div key={e.key} className="grid gap-3 border-b border-ink-100 pb-4 md:grid-cols-2">
                <div className="text-sm">
                  <div className="font-medium">{(miss || q) ? <span className="text-gold-700">{e.group} · </span> : null}{e.label}</div>
                  <code className="break-all text-xs text-brand-600">{e.key}</code>
                  {!isDef ? <p className="mt-1 whitespace-pre-line text-ink-500" dir={def.dir} lang={def.code}>{b}</p> : null}
                  {e.editIn ? <Link href={e.editIn} className="mt-1 inline-block text-xs underline">Edit the {def.name} text where it is made</Link> : null}
                </div>
                {locked ? (
                  <p className="whitespace-pre-line rounded-xl bg-ink-50 p-3 text-sm text-ink-600">{b}</p>
                ) : (
                  <textarea name={`t:${e.key}`} aria-label={e.label} lang={L.code} dir={L.dir} rows={Math.min(8, Math.max(1, Math.ceil(b.length / 70), b.split("\n").length))} defaultValue={value} className="input !h-auto py-2.5" />
                )}
              </div>
            );
          })}
          <div className="sticky bottom-4 flex justify-end">
            <button className="h-12 rounded-xl bg-ink-800 px-6 text-sm font-semibold text-white shadow-lg">Save</button>
          </div>
        </form>
      )}
    </>
  );
}
