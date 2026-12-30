"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleProductAction } from "./actions";

/** On/off switch in the product list. It moves at once and goes back if saving didn't work. */
export function ProductToggle({ id, name, field, label, value }: { id: number; name: string; field: "featured" | "active" | "soon"; label: string; value: boolean }) {
  const [on, setOn] = useState(value);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const flip = async () => {
    const next = !on;
    setOn(next);
    setBusy(true);
    try {
      const r = await toggleProductAction(id, field, next);
      setOn(r.value);
      if (r.needsPrice) router.push(`/admin/products/${id}?price=missing`); // orders can't open without a price
    } catch {
      setOn(!next);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={flip} disabled={busy} aria-label={`${label}: ${on ? "on" : "off"} for ${name}`} aria-pressed={on} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-herb-500" : "bg-ink-300"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
