import "server-only";
import { NextResponse } from "next/server";
import { codeEmail, emailMode, sendEmail } from "./email";
import type { CodePurpose } from "./customer";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Email a code and build the API response. In local development without an email provider, the code is returned so you can test. */
export async function sendCodeResponse(email: string, code: string, firstName: string, purpose: CodePurpose, points?: number) {
  const m = codeEmail(code, firstName, purpose, points);
  const r = await sendEmail(email, m.subject, m.html, m.text);
  if (!r.ok) return fail("We couldn't send the email right now. Please try again in a minute.", 502);
  const showCode = emailMode() === "outbox" && process.env.NODE_ENV !== "production";
  return NextResponse.json({ ok: true, email, sentTo: process.env.EMAIL_TEST_TO || email, devCode: showCode ? code : undefined });
}
