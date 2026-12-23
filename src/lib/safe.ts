/** JSON for a <script> tag: text such as "</script>" can't end the tag and start a new one. */
export const scriptJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

/** Our own messages are for customers; anything from the database or system is hidden behind `fallback`. */
export function publicError(e: unknown, fallback: string) {
  if (e instanceof Error && e.name === "Error" && !("code" in e) && !/sqlite|database|enoent/i.test(e.message)) return e.message;
  console.error(e);
  return fallback;
}

/** Only an address on this site: no "//other.site" and no "/\other.site". */
export const localPath = (p: string | undefined, fallback: string) => (p && /^\/(?![/\\])[^\\\s]*$/.test(p) ? p : fallback);

/** True when an upload says it is bigger than `max` (checked before reading it into memory) or won't say. */
export function tooBig(req: Request, max: number) {
  const n = Number(req.headers.get("content-length"));
  return !n || n > max + 100_000;
}
