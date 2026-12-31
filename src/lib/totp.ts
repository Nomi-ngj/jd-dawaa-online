import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/* Codes from an authenticator app (RFC 6238: SHA-1, 6 digits, 30 seconds), the kind every such app reads. */

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP = 30;

function base32(buf: Buffer) {
  let bits = 0;
  let v = 0;
  let out = "";
  for (const b of buf) {
    v = ((v << 8) | b) & 0xffff;
    bits += 8;
    while (bits >= 5) out += ABC[(v >>> (bits -= 5)) & 31];
  }
  return bits ? out + ABC[(v << (5 - bits)) & 31] : out;
}

function unbase32(s: string) {
  let bits = 0;
  let v = 0;
  const out: number[] = [];
  for (const c of s) {
    v = ((v << 5) | ABC.indexOf(c)) & 0xffff;
    if ((bits += 5) >= 8) out.push((v >>> (bits -= 8)) & 255);
  }
  return Buffer.from(out);
}

function codeAt(secret: string, step: number) {
  const t = Buffer.alloc(8);
  t.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", unbase32(secret)).update(t).digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const newSecret = () => base32(randomBytes(20));

/**
 * The 30-second step the code belongs to, or null when it is wrong. One step either side is allowed for a phone clock
 * that is slightly off; a step up to `last` was used before, so a code somebody saw being typed can't be used again.
 */
export function codeStep(secret: string, code: string, last = 0) {
  const now = Math.floor(Date.now() / 1000 / STEP);
  for (const s of [now, now - 1, now + 1]) if (s > last && same(codeAt(secret, s), code)) return s;
  return null;
}

export const otpauthUrl = (secret: string, email: string) => `otpauth://totp/${encodeURIComponent(`Jadeed Dawaa Admin:${email}`)}?secret=${secret}&issuer=${encodeURIComponent("Jadeed Dawaa Admin")}`;

/** Ten codes for when the phone is lost, like ABCDE-23456. No 0 or 1 in them, so those are read as O and I. Each works once; only their hashes are kept. */
export const newBackupCodes = () => Array.from({ length: 10 }, () => base32(randomBytes(7)).slice(0, 10).replace(/^(.{5})/, "$1-"));
export const backupHash = (code: string) => createHash("sha256").update(code.toUpperCase().replace(/0/g, "O").replace(/1/g, "I").replace(/[^A-Z2-7]/g, "")).digest("hex");
