import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";

/** Every picture already on the site (built-in and uploaded), for picture pickers in admin. */
export async function siteImages() {
  const list = async (dir: string, prefix: string) => (await readdir(path.join(process.cwd(), dir)).catch(() => [] as string[])).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).map((f) => `${prefix}/${f}`);
  return [...(await list("data/uploads", "/uploads")).reverse(), ...(await list("public/images", "/images"))];
}
