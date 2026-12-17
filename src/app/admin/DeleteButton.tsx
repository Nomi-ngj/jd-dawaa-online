"use client";

import { useState } from "react";

export function DeleteButton({ name, label = "Delete product", confirm: question }: { name?: string; label?: string; confirm?: string }) {
  const [confirm, setConfirm] = useState(false);
  if (!confirm)
    return (
      <button type="button" onClick={() => setConfirm(true)} className="rounded-full border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-50">
        {label}
      </button>
    );
  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="text-ink-600">{question ?? `Delete “${name}” permanently?`}</span>
      <button className="rounded-full bg-brand-500 px-4 py-2 font-semibold text-white">Yes, delete</button>
      <button type="button" onClick={() => setConfirm(false)} className="rounded-full px-3 py-2 text-ink-600 hover:bg-ink-200">Cancel</button>
    </span>
  );
}
