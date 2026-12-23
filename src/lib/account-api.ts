import "server-only";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { codeEmail, emailMode, sendEmail } from "./email";
import { getSettings } from "./settings";
import { getLiveLanguages, getT } from "./i18n/server";
import type { CodePurpose } from "./customer";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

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
  const showCode = emailMode() === "outbox" && process.env.NODE_ENV !== "production";
  return NextResponse.json({ ok: true, email, sentTo: process.env.EMAIL_TEST_TO || email, devCode: showCode ? code : undefined });
}
