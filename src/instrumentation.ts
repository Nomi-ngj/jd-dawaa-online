/** Runs once when the server starts, before the first visitor. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { noteRealAddress } = await import("./lib/real-address");
  noteRealAddress();
  // copy an old .env login and email keys into the database now, so .env can be emptied after one start
  const { adminAccount, emailConfig, loadProxyMode, sessionKey } = await import("./lib/secrets");
  await Promise.all([sessionKey(), adminAccount(), emailConfig(), loadProxyMode()]).catch((e) => console.error("[start]", (e as Error).message));
}
