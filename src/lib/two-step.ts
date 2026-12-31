import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { hit } from "./ratelimit";
import { adminAccount, saveAdminAccount, sessionKey } from "./secrets";
import { backupHash, codeStep, newBackupCodes } from "./totp";

/* Second step of the admin sign-in: a code from the owner's authenticator app, or one of his backup codes. */

const WIN = 15 * 60_000;

export const twoStepOn = async () => Boolean((await adminAccount())?.totp);

/** Proof that the password was right, good for five minutes and only for entering the code (it is not a sign-in). */
export async function passwordProof(email: string) {
  return new SignJWT({ email, role: "admin-code", ms: Date.now() }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("5m").sign(await sessionKey());
}

export async function readProof(token: string) {
  try {
    const { payload } = await jwtVerify(token, await sessionKey(), { algorithms: ["HS256"] });
    const a = await adminAccount(true);
    if (payload.role !== "admin-code" || !a || payload.email !== a.email || Number(payload.ms) < a.validAfter) return null;
    return a.email;
  } catch {
    return null;
  }
}

// one check at a time, so the same code sent twice at the same moment can't be accepted twice
let queue: Promise<unknown> = Promise.resolve();

/** Checks and uses up a code. `left` = backup codes that remain, when one was used. */
export function spendCode(raw: string): Promise<{ ok: boolean; error?: string; left?: number }> {
  const run = queue.then(async () => {
    const a = await adminAccount(true);
    if (!a?.totp) return { ok: false, error: "The authenticator is not set up." };
    if (!hit(`admin-code#${a.email}`, 0, 7, WIN)) return { ok: false, error: "Too many wrong codes. Please wait 15 minutes." };
    const code = raw.replace(/[\s-]/g, "");
    if (/^\d{6}$/.test(code)) {
      const step = codeStep(a.totp.secret, code, a.totp.last);
      if (step) {
        a.totp.last = step;
        await saveAdminAccount(a);
        return { ok: true };
      }
    } else if (code.length === 10) {
      const i = a.totp.backup.indexOf(backupHash(code));
      if (i >= 0) {
        a.totp.backup.splice(i, 1);
        await saveAdminAccount(a);
        return { ok: true, left: a.totp.backup.length };
      }
    }
    hit(`admin-code#${a.email}`, 1, 7, WIN);
    return { ok: false, error: "That code is wrong or was already used. Wait for the next one in the app and try again." };
  });
  queue = run.catch(() => {});
  return run;
}

/** Fresh backup codes; the old ones stop working. Shown once, only hashes are saved. */
export async function renewBackupCodes() {
  const a = await adminAccount(true);
  if (!a?.totp) return [];
  const codes = newBackupCodes();
  a.totp.backup = codes.map(backupHash);
  await saveAdminAccount(a);
  return codes;
}
