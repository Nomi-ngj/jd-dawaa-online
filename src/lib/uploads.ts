import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX = 5 * 1024 * 1024;

/** What the file really is, from its first bytes (the browser's own label can be faked). */
export function sniff(b: Buffer): "jpg" | "png" | "webp" | "avif" | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  if (b.subarray(4, 8).toString("latin1") === "ftyp" && /avif|avis/.test(b.subarray(8, 12).toString("latin1"))) return "avif";
  return null;
}

/** Saves an uploaded picture to data/uploads and returns its public path, or an error to show. */
export async function saveImage(f: File, baseName: string): Promise<{ path: string } | { error: string }> {
  if (f.size > MAX) return { error: `${f.name} is larger than 5 MB` };
  const buf = Buffer.from(await f.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) return { error: `${f.name}: only JPG, PNG, WebP or AVIF pictures` };
  const safe = baseName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";
  const name = `${safe}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
  const dir = path.join(process.cwd(), "data", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buf);
  return { path: `/uploads/${name}` };
}
