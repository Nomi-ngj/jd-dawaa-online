import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { csvCell, listSubscribers, markDownloaded } from "@/lib/subscribers";

// The offers list as a CSV file with the column names Hostinger Reach uses. &new=1 gives only people not downloaded before.
export async function GET(req: Request) {
  if (!(await verifySession((await cookies()).get(SESSION_COOKIE)?.value))) return new Response("Unauthorized", { status: 401 });
  const onlyNew = new URL(req.url).searchParams.get("new") === "1";
  const list = (await listSubscribers()).filter((s) => !onlyNew || !s.downloadedAt);
  const rows = [["Email", "First name", "Last name"], ...list.map((s) => [s.email, s.firstName, s.lastName])];
  await markDownloaded(list.map((s) => s.id));
  const name = `jd-offers-${onlyNew ? "new-" : ""}${new Date().toISOString().slice(0, 10)}.csv`;
  // the mark at the start keeps Urdu names readable in Excel
  return new Response("\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" },
  });
}
