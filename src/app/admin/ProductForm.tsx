"use client";

import Link from "next/link";
import { cloneElement, isValidElement, useId, useState } from "react";
import type { Product } from "@/lib/types";
import { allCategories, concernTags } from "@/lib/catalog";
import { saveProductAction } from "./actions";
import { btnClass } from "@/components/ui";

/** A labelled field. A single input/textarea/select is linked to its label (and hint) for screen readers; several controls become a named group. */
function F({ label, children, hint, className = "" }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  const id = useId();
  const single = isValidElement<{ id?: string }>(children) && typeof children.type === "string" && ["input", "textarea", "select"].includes(children.type);
  if (single) {
    const fieldId = children.props.id ?? id;
    return (
      <div className={className}>
        <label className="label" htmlFor={fieldId}>{label}</label>
        {cloneElement(children as React.ReactElement<Record<string, unknown>>, { id: fieldId, "aria-describedby": hint ? `${id}-hint` : undefined })}
        {hint ? <p id={`${id}-hint`} className="mt-1 text-xs text-ink-500">{hint}</p> : null}
      </div>
    );
  }
  return (
    <div className={className} role="group" aria-labelledby={`${id}-label`} aria-describedby={hint ? `${id}-hint` : undefined}>
      <p id={`${id}-label`} className="label">{label}</p>
      {children}
      {hint ? <p id={`${id}-hint`} className="mt-1 text-xs text-ink-500">{hint}</p> : null}
    </div>
  );
}

export function ProductForm({ p }: { p?: Product }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      const r = await saveProductAction(null, new FormData(e.currentTarget));
      if (r && "ok" in r) return window.location.assign("/admin/products?saved=1"); // a full load: the list shows what was just saved
      setError(r?.error || "Not saved. Please try again.");
    } catch {
      setError("Not saved. Check your internet and try again.");
    }
    setPending(false);
  };
  const [previews, setPreviews] = useState<string[]>([]);
  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">Basics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Product name *" className="sm:col-span-2"><input name="name" required defaultValue={p?.name} className="input" /></F>
            <F label="Urdu name"><input name="urduName" defaultValue={p?.urduName} dir="rtl" className="input" /></F>
            <F label="URL slug" hint="Leave empty to create from the name"><input name="slug" defaultValue={p?.slug} className="input" /></F>
            <F label="Short description (one line)" className="sm:col-span-2"><input name="short" defaultValue={p?.short} className="input" /></F>
            <F label="Full description" className="sm:col-span-2"><textarea name="description" defaultValue={p?.description} rows={4} className="input" /></F>
            <F label="Benefits" hint="One per line" className="sm:col-span-2"><textarea name="benefits" defaultValue={p?.benefits.join("\n")} rows={4} className="input" /></F>
            <F label="How to use" className="sm:col-span-2"><textarea name="howToUse" defaultValue={p?.howToUse} rows={3} className="input" /></F>
            <F label="Ingredients" className="sm:col-span-2"><textarea name="ingredients" defaultValue={p?.ingredients} rows={2} className="input" /></F>
            <F label="Precautions" className="sm:col-span-2"><textarea name="precautions" defaultValue={p?.precautions} rows={3} className="input" /></F>
          </div>
        </section>
        <section className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">Images</h2>
          <F label="Upload images" hint="JPG, PNG or WebP, up to 5 MB each. First image is the main photo.">
            <input
              type="file"
              name="upload"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={(e) => setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))}
              className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-ink-800 file:px-4 file:py-2 file:font-semibold file:text-white"
            />
          </F>
          {previews.length ? (
            <div className="flex flex-wrap gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {previews.map((src) => <img key={src} src={src} alt="" className="h-20 w-20 rounded-lg object-cover" />)}
            </div>
          ) : null}
          <F label="Existing image paths" hint="One per line. Remove a line to remove that image. Uploaded images are added after these.">
            <textarea name="images" defaultValue={p?.images.join("\n")} rows={4} className="input font-mono text-xs" />
          </F>
          {p?.images.length ? (
            <div className="flex flex-wrap gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.images.map((src) => <img key={src} src={src} alt="" className="h-20 w-20 rounded-lg object-cover" />)}
            </div>
          ) : null}
        </section>
      </div>
      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">Pricing & stock</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Price (Rs.) *" hint="0 only while the product is “Coming soon”"><input name="price" type="number" min={0} required defaultValue={p?.price} className="input" /></F>
            <F label="Old price (Rs.)" hint="Shows as struck-through"><input name="oldPrice" type="number" min={0} defaultValue={p?.oldPrice ?? ""} className="input" /></F>
            <F label="Size / pack"><input name="size" defaultValue={p?.size} placeholder="60ml" className="input" /></F>
            <F label="Stock"><input name="stock" type="number" min={0} defaultValue={p?.stock ?? 100} className="input" /></F>
          </div>
          <F label="Size options" hint="Optional. One per line: size | price | old price — e.g. 120ml | 820 | 980">
            <textarea name="variants" defaultValue={p?.variants.map((v) => [v.size, v.price, v.oldPrice ?? ""].join(" | ")).join("\n")} rows={3} className="input font-mono text-xs" />
          </F>
        </section>
        <section className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold">Organisation</h2>
          <F label="Category">
            <select name="category" defaultValue={p?.category ?? "herbal-oils"} className="input">
              {allCategories().map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </F>
          <div>
            <p className="label">Health concerns</p>
            <div className="flex flex-wrap gap-2">
              {concernTags().map((c) => (
                <label key={c.tag} className="flex cursor-pointer items-center gap-2 rounded-full border border-ink-200 px-3 py-1.5 text-sm has-[:checked]:border-herb-500 has-[:checked]:bg-herb-50">
                  <input type="checkbox" name="concerns" value={c.tag} defaultChecked={p?.concerns.includes(c.tag)} className="accent-herb-500" />
                  {c.label}
                </label>
              ))}
            </div>
          </div>
          <F label="Badge" hint="e.g. Best Seller, New, Save 15%"><input name="badge" defaultValue={p?.badge ?? ""} className="input" /></F>
          <p className="rounded-xl bg-ink-50 p-3 text-sm text-ink-600">
            Rating: {p && p.reviews ? `${p.rating.toFixed(1)} from ${p.reviews} review${p.reviews === 1 ? "" : "s"}` : "no reviews yet"}. Stars come only from real reviews added in <Link href="/admin/reviews" className="underline">Reviews</Link>.
          </p>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={p?.featured} className="accent-herb-500" /> Show in Best Sellers on home page</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p ? p.active : true} className="accent-herb-500" /> Visible in store</label>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="soon" defaultChecked={p?.soon} className="mt-1 accent-herb-500" /> <span>Coming soon<span className="block text-ink-500">Customers see it without a price and can ask the hakeem, but can’t order it. Untick to open orders.</span></span></label>
        </section>
        {error ? <p role="alert" className="rounded-xl bg-brand-50 p-3 text-sm text-brand-700">{error}</p> : null}
        <button className={btnClass("primary", "lg", "w-full")} disabled={pending}>{pending ? "Saving…" : p ? "Save changes" : "Create product"}</button>
      </div>
    </form>
  );
}
