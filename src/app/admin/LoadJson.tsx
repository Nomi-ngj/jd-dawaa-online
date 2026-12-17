"use client";

/** Fill the boxes of the translation form from a JSON file, to check before saving. */
export function LoadJson({ form }: { form: string }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">Load a JSON into the boxes</span>
      <input
        type="file"
        accept=".json,application/json"
        className="mt-2 block w-full text-sm"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            const data = JSON.parse(await f.text()) as Record<string, string>;
            const el = document.getElementById(form) as HTMLFormElement | null;
            let n = 0;
            for (const [k, v] of Object.entries(data)) {
              const box = el?.querySelector<HTMLTextAreaElement>(`[name="t:${CSS.escape(k)}"]`);
              if (box && typeof v === "string" && v.trim()) { box.value = v; n++; }
            }
            alert(`${n} boxes filled on this page. Check them and press Save.`);
          } catch {
            alert("This file is not valid JSON.");
          }
          e.target.value = "";
        }}
      />
      <span className="mt-1 block text-ink-500">Fills only the texts shown on this page. Nothing is saved until you press Save.</span>
    </label>
  );
}
