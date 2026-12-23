"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Concern, FaqGroup, Post } from "@/lib/seed-content";
import { Icon, ICON_NAMES } from "@/components/Icon";
import { btnClass } from "@/components/ui";
import { ImageField } from "./ImageField";
import { saveArticle, saveQuestions, saveRemedy } from "./content-actions";

/* Shared bits */

function Field({ label, value, onChange, area, rows = 3, hint, placeholder }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; rows?: number; hint?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {area ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} placeholder={placeholder} className="input !h-auto py-2.5" />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input" />
      )}
      {hint ? <span className="mt-1 block text-xs text-ink-500">{hint}</span> : null}
    </label>
  );
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const rid = () => Math.random().toString(36).slice(2, 8);

function move<T>(list: T[], i: number, d: number) {
  const out = [...list];
  const [it] = out.splice(i, 1);
  out.splice(Math.max(0, Math.min(out.length, i + d)), 0, it);
  return out;
}

function RowTools({ i, n, onMove, onRemove, what }: { i: number; n: number; onMove: (d: number) => void; onRemove: () => void; what: string }) {
  return (
    <span className="flex gap-1">
      <button type="button" onClick={() => onMove(-1)} disabled={i === 0} aria-label={`Move ${what} up`} className="rounded-lg border border-ink-200 px-2.5 py-1 text-sm disabled:opacity-40">↑</button>
      <button type="button" onClick={() => onMove(1)} disabled={i === n - 1} aria-label={`Move ${what} down`} className="rounded-lg border border-ink-200 px-2.5 py-1 text-sm disabled:opacity-40">↓</button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${what}`} className="rounded-lg border border-ink-200 px-2.5 py-1 text-sm text-danger">Remove</button>
    </span>
  );
}

function SaveBar({ pending, error, onSave, label = "Save", note }: { pending: boolean; error: string; onSave: () => void; label?: string; note?: string }) {
  return (
    <div className="sticky bottom-4 z-10 mt-6 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-ink-200 bg-white/95 p-3 shadow-lg backdrop-blur">
      {error ? <p role="alert" className="me-auto text-sm text-danger">{error}</p> : note ? <p className="me-auto text-sm text-ink-500">{note}</p> : null}
      <button type="button" onClick={onSave} disabled={pending} className="h-11 rounded-xl bg-ink-800 px-6 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "Saving…" : label}
      </button>
    </div>
  );
}

const card = "space-y-4 rounded-2xl border border-ink-200 bg-white p-5";

/* Articles */

type Block = Post["body"][number];
const blockType = (b: Block) => (b.h !== undefined ? "h" : b.quote !== undefined ? "quote" : b.list !== undefined ? "list" : "p");
const BLOCK_LABEL = { h: "Heading", p: "Paragraph", list: "List", quote: "Quote" } as const;

export function ArticleEditor({ initial, visible: v0, products, images, isNew }: { initial: Post; visible: boolean; products: { slug: string; name: string }[]; images: string[]; isNew: boolean }) {
  const router = useRouter();
  const [p, setP] = useState<Post>(initial);
  const [visible, setVisible] = useState(v0);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const up = (patch: Partial<Post>) => setP((x) => ({ ...x, ...patch }));
  const setBlock = (i: number, b: Block) => up({ body: p.body.map((x, j) => (j === i ? b : x)) });
  const save = () =>
    start(async () => {
      setError("");
      const r = await saveArticle(JSON.stringify({ ...p, visible }), isNew ? "" : initial.slug);
      if ("error" in r) setError(r.error);
      else router.push(`/admin/articles/${r.slug}?note=${encodeURIComponent("Saved. Translate it in Translations → Journal.")}`);
    });
  return (
    <div className="space-y-5">
      <section className={card}>
        <Field label="Title" value={p.title} onChange={(v) => up({ title: v, ...(slugTouched ? {} : { slug: slugify(v) }) })} />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Web address" value={p.slug} onChange={(v) => { setSlugTouched(true); up({ slug: slugify(v) }); }} hint={`/blog/${p.slug || "…"}${isNew ? "" : " — changing it breaks old links and its translations"}`} />
          <Field label="Topic" value={p.category} onChange={(v) => up({ category: v })} placeholder="Hair Care" />
          <Field label="Author" value={p.author} onChange={(v) => up({ author: v })} placeholder="JD Herbal Team" />
          <Field label="Reading time" value={p.readTime} onChange={(v) => up({ readTime: v })} placeholder="4 min read" />
          <label className="block">
            <span className="label">Date</span>
            <input type="date" value={p.date} onChange={(e) => up({ date: e.target.value })} className="input" />
          </label>
          <label className="flex items-center gap-3 self-end pb-3 text-sm">
            <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-4 w-4" /> Published on the website
          </label>
        </div>
        <Field area label="Summary (shown on cards and Google)" value={p.excerpt} onChange={(v) => up({ excerpt: v })} />
        <ImageField label="Picture" value={p.image} onChange={(v) => up({ image: v })} images={images} />
      </section>

      <section className={card}>
        <h2 className="font-semibold">Article</h2>
        {p.body.map((b, i) => {
          const type = blockType(b);
          return (
            <div key={i} className="rounded-xl border border-ink-100 p-3">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <select value={type} onChange={(e) => { const t = e.target.value; const text = b.h ?? b.p ?? b.quote ?? b.list?.join("\n") ?? ""; setBlock(i, t === "h" ? { h: text } : t === "quote" ? { quote: text } : t === "list" ? { list: text.split("\n") } : { p: text }); }} className="input h-9 w-auto py-0 text-sm" aria-label={`Part ${i + 1} type`}>
                  {Object.entries(BLOCK_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                <span className="text-xs text-ink-500">Part {i + 1}</span>
                <span className="ms-auto"><RowTools i={i} n={p.body.length} what={`part ${i + 1}`} onMove={(d) => up({ body: move(p.body, i, d) })} onRemove={() => up({ body: p.body.filter((_, j) => j !== i) })} /></span>
              </div>
              {type === "h" ? <input value={b.h} onChange={(e) => setBlock(i, { h: e.target.value })} className="input font-semibold" aria-label={`Part ${i + 1} heading`} /> : null}
              {type === "p" ? <textarea value={b.p} onChange={(e) => setBlock(i, { p: e.target.value })} rows={4} className="input !h-auto py-2.5" aria-label={`Part ${i + 1} text`} /> : null}
              {type === "quote" ? <textarea value={b.quote} onChange={(e) => setBlock(i, { quote: e.target.value })} rows={2} className="input !h-auto py-2.5 italic" aria-label={`Part ${i + 1} quote`} /> : null}
              {type === "list" ? <textarea value={b.list?.join("\n")} onChange={(e) => setBlock(i, { list: e.target.value.split("\n") })} rows={4} className="input !h-auto py-2.5" aria-label={`Part ${i + 1} list, one item per line`} placeholder="One item per line" /> : null}
            </div>
          );
        })}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(BLOCK_LABEL) as (keyof typeof BLOCK_LABEL)[]).map((k) => (
            <button key={k} type="button" onClick={() => up({ body: [...p.body, k === "h" ? { h: "" } : k === "quote" ? { quote: "" } : k === "list" ? { list: [] } : { p: "" }] })} className={btnClass("secondary", "sm")}>
              <Icon name="plus" size={14} /> {BLOCK_LABEL[k]}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink-500">Translations are linked to each part&apos;s position. After moving parts, check the translation in Translations → Journal.</p>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Products in this article <span className="font-normal text-ink-500">(up to 6)</span></h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((x) => (
            <label key={x.slug} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={p.products.includes(x.slug)} disabled={!p.products.includes(x.slug) && p.products.length >= 6} onChange={(e) => up({ products: e.target.checked ? [...p.products, x.slug] : p.products.filter((s) => s !== x.slug) })} className="h-4 w-4" />
              {x.name}
            </label>
          ))}
        </div>
      </section>

      <SaveBar pending={pending} error={error} onSave={save} label={isNew ? "Publish article" : "Save article"} note="Texts here are English. Other languages: Translations → Journal." />
    </div>
  );
}

/* Remedies */

type Pair = Record<string, string>;
function Pairs({ title, list, a, b, aLabel, bLabel, onChange }: { title: string; list: Pair[]; a: string; b: string; aLabel: string; bLabel: string; onChange: (l: Pair[]) => void }) {
  return (
    <section className={card}>
      <h2 className="font-semibold">{title}</h2>
      {list.map((x, i) => (
        <div key={i} className="grid gap-3 rounded-xl border border-ink-100 p-3 md:grid-cols-[1fr_2fr_auto]">
          <Field label={aLabel} value={x[a] ?? ""} onChange={(v) => onChange(list.map((y, j) => (j === i ? { ...y, [a]: v } : y)))} />
          <Field area rows={2} label={bLabel} value={x[b] ?? ""} onChange={(v) => onChange(list.map((y, j) => (j === i ? { ...y, [b]: v } : y)))} />
          <span className="self-end pb-2"><RowTools i={i} n={list.length} what={`${title} ${i + 1}`} onMove={(d) => onChange(move(list, i, d))} onRemove={() => onChange(list.filter((_, j) => j !== i))} /></span>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, { [a]: "", [b]: "" }])} className={btnClass("secondary", "sm")}><Icon name="plus" size={14} /> Add</button>
    </section>
  );
}

export function RemedyEditor({ initial, visible: v0, sort: s0, tags, images, isNew }: { initial: Concern; visible: boolean; sort: number; tags: { tag: string; label: string }[]; images: string[]; isNew: boolean }) {
  const router = useRouter();
  const [c, setC] = useState<Concern>(initial);
  const [visible, setVisible] = useState(v0);
  const [sort, setSort] = useState(s0);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const up = (patch: Partial<Concern>) => setC((x) => ({ ...x, ...patch }));
  const save = () =>
    start(async () => {
      setError("");
      const r = await saveRemedy(JSON.stringify({ ...c, visible, sort }), isNew ? "" : initial.slug);
      if ("error" in r) setError(r.error);
      else router.push(`/admin/remedies/${r.slug}?note=${encodeURIComponent("Saved. Translate it in Translations → Remedies.")}`);
    });
  return (
    <div className="space-y-5">
      <section className={card}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Name" value={c.name} onChange={(v) => up({ name: v, ...(slugTouched ? {} : { slug: slugify(v) }) })} />
          <Field label="Web address" value={c.slug} onChange={(v) => { setSlugTouched(true); up({ slug: slugify(v) }); }} hint={`/concern/${c.slug || "…"}${isNew ? "" : " — changing it breaks old links and its translations"}`} />
          <label className="block">
            <span className="label">Products shown</span>
            <select value={c.tag} onChange={(e) => up({ tag: e.target.value })} className="input">
              <option value="">None</option>
              {tags.map((t) => <option key={t.tag} value={t.tag}>{t.label}</option>)}
            </select>
            <span className="mt-1 block text-xs text-ink-500">Products ticked with this health concern appear on the page.</span>
          </label>
          <label className="block">
            <span className="label">Icon</span>
            <select value={c.icon} onChange={(e) => up({ icon: e.target.value })} className="input">
              {ICON_NAMES().map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">Order</span>
            <input type="number" min={0} value={sort} onFocus={(e) => e.currentTarget.select()} onChange={(e) => setSort(Number(e.target.value) || 0)} className="input" />
            <span className="mt-1 block text-xs text-ink-500">Smaller numbers come first (the footer shows the first 4).</span>
          </label>
          <label className="flex items-center gap-3 self-end pb-3 text-sm">
            <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-4 w-4" /> Published on the website
          </label>
        </div>
        <ImageField label="Picture" value={c.image} onChange={(v) => up({ image: v })} images={images} />
        <Field area label="Introduction" value={c.intro} onChange={(v) => up({ intro: v })} />
        <Field area rows={4} label="The traditional (Unani) view" value={c.understanding} onChange={(v) => up({ understanding: v })} />
      </section>
      <Pairs title="Good to know" list={c.facts} a="title" b="text" aLabel="Title" bLabel="Text" onChange={(l) => up({ facts: l as Concern["facts"] })} />
      <Pairs title="Daily routine" list={c.routine} a="when" b="text" aLabel="When" bLabel="What to do" onChange={(l) => up({ routine: l as Concern["routine"] })} />
      <Pairs title="Tips" list={c.tips} a="title" b="text" aLabel="Title" bLabel="Text" onChange={(l) => up({ tips: l as Concern["tips"] })} />
      <SaveBar pending={pending} error={error} onSave={save} label={isNew ? "Publish remedy" : "Save remedy"} note="Texts here are English. Other languages: Translations → Remedies." />
    </div>
  );
}

/* Questions page */

export function QuestionsEditor({ initial }: { initial: FaqGroup[] }) {
  const router = useRouter();
  const [groups, setGroups] = useState<FaqGroup[]>(initial);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const setGroup = (i: number, g: FaqGroup) => setGroups((l) => l.map((x, j) => (j === i ? g : x)));
  const save = () =>
    start(async () => {
      setError("");
      const r = await saveQuestions(JSON.stringify(groups));
      if ("error" in r) setError(r.error);
      else router.replace(`/admin/questions?note=${encodeURIComponent("Saved. Translate new questions in Translations → Questions.")}`);
    });
  return (
    <div className="space-y-5">
      {groups.map((g, gi) => (
        <section key={g.id ?? gi} className={card}>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1"><Field label="Group heading" value={g.group} onChange={(v) => setGroup(gi, { ...g, group: v })} /></div>
            <RowTools i={gi} n={groups.length} what={`group ${g.group}`} onMove={(d) => setGroups(move(groups, gi, d))} onRemove={() => setGroups(groups.filter((_, j) => j !== gi))} />
          </div>
          {g.items.map((it, ii) => (
            <div key={it.id ?? ii} className="grid gap-3 rounded-xl border border-ink-100 p-3 md:grid-cols-[1fr_auto]">
              <div className="space-y-3">
                <Field label={`Question ${ii + 1}`} value={it.q} onChange={(v) => setGroup(gi, { ...g, items: g.items.map((x, j) => (j === ii ? { ...x, q: v } : x)) })} />
                <Field area rows={2} label="Answer" value={it.a} onChange={(v) => setGroup(gi, { ...g, items: g.items.map((x, j) => (j === ii ? { ...x, a: v } : x)) })} hint="You can write {free_over} or {fee} for the delivery amounts." />
              </div>
              <span className="self-start"><RowTools i={ii} n={g.items.length} what={`question ${ii + 1}`} onMove={(d) => setGroup(gi, { ...g, items: move(g.items, ii, d) })} onRemove={() => setGroup(gi, { ...g, items: g.items.filter((_, j) => j !== ii) })} /></span>
            </div>
          ))}
          <button type="button" onClick={() => setGroup(gi, { ...g, items: [...g.items, { id: rid(), q: "", a: "" }] })} className={btnClass("secondary", "sm")}><Icon name="plus" size={14} /> Add a question</button>
        </section>
      ))}
      <button type="button" onClick={() => setGroups([...groups, { id: rid(), group: "", items: [{ id: rid(), q: "", a: "" }] }])} className={btnClass("secondary", "md")}><Icon name="plus" size={16} /> Add a group</button>
      <SaveBar pending={pending} error={error} onSave={save} label="Save questions" note="Questions also appear in Google results. Texts are English; translate in Translations → Questions." />
    </div>
  );
}
