"use client";

import { useMemo, useState } from "react";

const PRESETS = [
  { label: "Facebook post", source: "facebook", medium: "social" },
  { label: "Facebook / Instagram ad", source: "facebook", medium: "paid" },
  { label: "WhatsApp status / group", source: "whatsapp", medium: "social" },
  { label: "TikTok", source: "tiktok", medium: "social" },
  { label: "YouTube", source: "youtube", medium: "video" },
  { label: "Influencer", source: "influencer", medium: "referral" },
];

/** Makes a tagged link, so Analytics can show which post or ad brought the orders. */
export function UtmBuilder({ site }: { site: string }) {
  const [page, setPage] = useState(`${site}/en`);
  const [source, setSource] = useState("facebook");
  const [medium, setMedium] = useState("social");
  const [campaign, setCampaign] = useState("");
  const [copied, setCopied] = useState(false);
  const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const link = useMemo(() => {
    try {
      const u = new URL(page);
      if (source) u.searchParams.set("utm_source", slug(source));
      if (medium) u.searchParams.set("utm_medium", slug(medium));
      if (campaign) u.searchParams.set("utm_campaign", slug(campaign));
      return u.toString();
    } catch {
      return "";
    }
  }, [page, source, medium, campaign]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" onClick={() => { setSource(p.source); setMedium(p.medium); }} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${source === p.source && medium === p.medium ? "border-ink-800 bg-ink-800 text-white" : "border-ink-200 bg-white"}`}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="label" htmlFor="utm-page">Page to link to</label>
          <input id="utm-page" className="input" value={page} onChange={(e) => setPage(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="utm-source">Where it is posted</label>
          <input id="utm-source" className="input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="facebook" />
        </div>
        <div>
          <label className="label" htmlFor="utm-medium">Type</label>
          <input id="utm-medium" className="input" value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="social, paid, email" />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="utm-campaign">Campaign name</label>
          <input id="utm-campaign" className="input" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="eid-sale" />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-ink-50 p-3">
        <code className="min-w-0 flex-1 break-all text-xs">{link || "Enter a full page address, like https://jadeeddawaa.com/en/shop"}</code>
        <button type="button" disabled={!link} onClick={() => navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })} className="h-10 rounded-xl bg-ink-800 px-4 text-sm font-semibold text-white disabled:opacity-50">
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
