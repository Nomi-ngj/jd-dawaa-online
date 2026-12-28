import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";
import { getLanguages, getTexts } from "@/lib/i18n/server";
import { SEO_PAGES } from "@/lib/i18n/seo-pages";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { saveSeoSettings } from "../../site-actions";
import { saveTranslations } from "../../i18n-actions";

export const metadata = { title: "Search engines" };

type SP = Promise<{ lang?: string; note?: string }>;

export default async function SeoPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const s = await getSettings(true);
  const site = siteUrl(s);
  const langs = await getLanguages();
  const def = langs.find((l) => l.isDefault) ?? langs[0];
  const L = langs.find((l) => l.code === sp.lang) ?? def;
  const own = await getTexts(L.code);
  const base = await getTexts(def.code);
  const images = (await readdir(path.join(process.cwd(), "public/images")).catch(() => [] as string[])).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  const val = (key: string, fallback: string) => own[key] ?? (L.code === def.code ? base[key] || fallback : "");
  const here = `/admin/seo?lang=${L.code}`;

  return (
    <>
      <PageTitle title="Search engines" sub="How the website shows up on Google and when a link is shared on WhatsApp or Facebook." />
      <Note note={sp.note} />

      <form action={saveSeoSettings} className="mb-8 grid gap-5 rounded-2xl border border-ink-200 bg-white p-5 md:grid-cols-2">
        <div>
          <label className="label" htmlFor="siteUrl">Website address</label>
          <input id="siteUrl" name="siteUrl" className="input" placeholder="https://jadeeddawaa.com" defaultValue={s.seo.siteUrl} />
          <p className="mt-1.5 text-xs text-ink-500">The real address once the site is live. Google links, the sitemap and share previews use it. Now: {site}</p>
        </div>
        <div>
          <label className="label" htmlFor="shareImage">Share picture</label>
          <input id="shareImage" name="shareImage" list="images" className="input" defaultValue={s.seo.shareImage} />
          <datalist id="images">{images.map((f) => <option key={f} value={`/images/${f}`} />)}</datalist>
          <p className="mt-1.5 text-xs text-ink-500">Shown when a page is shared. A wide picture works best (1200 × 630).</p>
        </div>
        <label className="flex items-start gap-3 text-sm md:col-span-2">
          <input type="checkbox" name="indexing" defaultChecked={s.seo.indexing} className="mt-1 h-4 w-4" />
          <span>
            <b>Let search engines list this website</b>
            <span className="block text-ink-500">Turn off only for a test copy of the site. When off, Google is asked not to show any page.</span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-3 md:col-span-2">
          <button className="h-11 rounded-xl bg-ink-800 px-5 text-sm font-semibold text-white">Save</button>
          <a href="/sitemap.xml" target="_blank" className="text-sm underline">Open sitemap.xml</a>
          <a href="/robots.txt" target="_blank" className="text-sm underline">Open robots.txt</a>
        </div>
      </form>

      <h2 className="mb-2 font-display text-xl">Page titles and descriptions</h2>
      <p className="mb-4 text-sm text-ink-600">What Google shows for each page. Keep titles under 60 letters and descriptions under 160. Products, articles and remedies use their own name and short text.</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {langs.map((l) => (
          <Link key={l.code} href={`/admin/seo?lang=${l.code}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${l.code === L.code ? "bg-ink-800 text-white" : "border border-ink-200 bg-white"}`}>
            {l.name}
          </Link>
        ))}
      </div>
      <form action={saveTranslations} className="space-y-4">
        <input type="hidden" name="lang" value={L.code} />
        <input type="hidden" name="back" value={here} />
        {SEO_PAGES.map((p) => {
          const title = val(`seo_${p.id}_title`, p.title);
          const desc = val(`seo_${p.id}_description`, p.description);
          return (
            <fieldset key={p.id} className="grid gap-4 rounded-2xl border border-ink-200 bg-white p-5 lg:grid-cols-[1fr_340px]">
              <div className="space-y-3">
                <legend className="font-semibold">{p.label} <span className="font-normal text-ink-500">/{L.code}{p.path === "/" ? "" : p.path}</span></legend>
                <div>
                  <label className="label" htmlFor={`${p.id}-t`}>Title</label>
                  <input id={`${p.id}-t`} name={`t:seo_${p.id}_title`} defaultValue={title} placeholder={L.code === def.code ? "" : base[`seo_${p.id}_title`] || p.title} maxLength={90} dir={L.dir} lang={L.code} className="input" />
                </div>
                <div>
                  <label className="label" htmlFor={`${p.id}-d`}>Description</label>
                  <textarea id={`${p.id}-d`} name={`t:seo_${p.id}_description`} defaultValue={desc} placeholder={L.code === def.code ? "" : base[`seo_${p.id}_description`] || p.description} maxLength={300} rows={2} dir={L.dir} lang={L.code} className="input !h-auto py-2.5" />
                </div>
                <div>
                  <label className="label" htmlFor={`${p.id}-k`}>Keywords <span className="font-normal text-ink-500">(comma separated)</span></label>
                  <input id={`${p.id}-k`} name={`t:seo_${p.id}_keywords`} defaultValue={val(`seo_${p.id}_keywords`, p.keywords)} placeholder={L.code === def.code ? "" : base[`seo_${p.id}_keywords`] || p.keywords} dir={L.dir} lang={L.code} className="input" />
                </div>
              </div>
              {/* a rough Google result preview */}
              <div className="self-start rounded-xl bg-ink-50 p-4 text-[13px]" dir={L.dir} lang={L.code}>
                <p className="text-ink-500">{site.replace(/^https?:\/\//, "")} › {L.code}{p.path === "/" ? "" : p.path.replace("/", " › ")}</p>
                <p className="mt-1 text-[17px] leading-snug text-[#1a0dab]">{(title || base[`seo_${p.id}_title`] || p.title) + (p.id === "home" ? "" : ` | ${s.brand.name}`)}</p>
                <p className="mt-1 line-clamp-2 text-ink-600">{desc || base[`seo_${p.id}_description`] || p.description}</p>
                {title.length > 60 ? <p className="mt-2 text-xs text-brand-600">Title is {title.length} letters; Google may cut it.</p> : null}
                {desc.length > 160 ? <p className="mt-1 text-xs text-brand-600">Description is {desc.length} letters; Google may cut it.</p> : null}
              </div>
            </fieldset>
          );
        })}
        <div className="sticky bottom-4 flex justify-end">
          <button className="h-12 rounded-xl bg-ink-800 px-6 text-sm font-semibold text-white shadow-lg">Save {L.name} texts</button>
        </div>
      </form>
    </>
  );
}
