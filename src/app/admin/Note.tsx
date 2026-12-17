/** The message after a save (?note=… in the address). "error:" notes are red. */
export function Note({ note }: { note?: string }) {
  if (!note) return null;
  const err = note.startsWith("error:");
  return <p role="status" className={`mb-5 rounded-xl px-4 py-3 text-sm ${err ? "bg-brand-50 text-brand-700" : "bg-herb-50 text-herb-700"}`}>{err ? note.slice(6) : note}</p>;
}
