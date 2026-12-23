import "server-only";
import { emailConfig } from "./secrets";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { codeEmail, emailMode, sendEmail } from "./email";
import { getSettings } from "./settings";
import { getLiveLanguages, getT } from "./i18n/server";
import type { CodePurpose } from "./customer";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** On the live shop codes must really be sent; otherwise say so instead of promising an email that never comes. */
export async function noEmailYet() {
  return process.env.NODE_ENV === "production" && (await emailMode()) === "outbox" ? fail(NO_EMAIL, 503) : null;
}
const NO_EMAIL = "We can't send emails yet, so accounts aren't available right now. You can still order without an account.";

/** Email a code and build the API response. In local development without an email provider, the code is returned so you can test. */
export async function sendCodeResponse(email: string, code: string, firstName: string, purpose: CodePurpose, points?: number) {
  // the email goes out in the language the visitor is using on the site
  await getSettings();
  const langs = await getLiveLanguages();
  const want = (await cookies()).get("jd-lang")?.value;
  const lang = langs.find((l) => l.code === want) ?? langs.find((l) => l.isDefault) ?? langs[0];
  const m = codeEmail(code, firstName, purpose, await getT(lang.code), lang.dir === "rtl", points);
  const r = await sendEmail(email, m.subject, m.html, m.text);
  if (!r.ok) return fail("We couldn't send the email right now. Please try again in a minute.", 502);
  const showCode = (await emailMode()) === "outbox" && process.env.NODE_ENV !== "production";
  return NextResponse.json({ ok: true, email, sentTo: (await emailConfig()).testTo || email, devCode: showCode ? code : undefined });
}
