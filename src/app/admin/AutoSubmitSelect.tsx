"use client";

export function AutoSubmitSelect({ name, defaultValue, options }: { name: string; defaultValue: string; options: string[] }) {
  return (
    <select name={name} defaultValue={defaultValue} onChange={(e) => e.currentTarget.form?.requestSubmit()} className="h-8 rounded-lg border border-ink-200 bg-white px-2 text-xs" aria-label="Change status">
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
