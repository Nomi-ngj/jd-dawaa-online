"use client";

import { useId, useRef, useState } from "react";

/** A picture setting: shows the picture, lets you type a path, pick one already on the site, or upload a new one. */
export function ImageField({ label, value, onChange, images = [], hint }: { label: string; value: string; onChange: (v: string) => void; images?: string[]; hint?: string }) {
  const id = useId();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const upload = async (f: File) => {
    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("file", f);
    body.append("name", label);
    try {
      const r = await fetch("/api/admin/upload", { method: "POST", body });
      const j = (await r.json()) as { path?: string; error?: string };
      if (j.path) onChange(j.path);
      else setError(j.error || "Upload failed");
    } catch {
      setError("Upload failed. Check the connection and try again.");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };
  return (
    <div className="flex gap-3">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ink-200 bg-ink-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <label className="label" htmlFor={id}>{label}</label>
        <div className="flex gap-2">
          <input id={id} list={`${id}-list`} value={value} onChange={(e) => onChange(e.target.value)} className="input min-w-0 flex-1" placeholder="/images/… or upload" />
          <datalist id={`${id}-list`}>{images.map((x) => <option key={x} value={x} />)}</datalist>
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" id={`${id}-file`} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <label htmlFor={`${id}-file`} className={`grid h-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-ink-300 bg-white px-3 text-sm font-semibold ${busy ? "pointer-events-none opacity-60" : ""}`}>
            {busy ? "Uploading…" : "Upload"}
          </label>
        </div>
        {error ? <p role="alert" className="mt-1 text-xs text-danger">{error}</p> : hint ? <p className="mt-1 text-xs text-ink-500">{hint}</p> : null}
      </div>
    </div>
  );
}
