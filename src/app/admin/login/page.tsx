import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const configured = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && (process.env.SESSION_SECRET?.length ?? 0) >= 32);
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl border border-ink-200 bg-white p-8 shadow-[var(--shadow-card)]">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500 font-display text-lg font-bold text-white">JD</span>
          <div>
            <p className="font-display text-xl font-bold">JD Admin</p>
            <p className="text-sm text-ink-500">Sign in to manage your store</p>
          </div>
        </div>
        {configured ? (
          <LoginForm next={next ?? "/admin"} />
        ) : (
          <p className="rounded-xl bg-gold-100 p-4 text-sm text-gold-700">Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and SESSION_SECRET (32+ characters) in the .env file, then restart the server.</p>
        )}
      </div>
    </div>
  );
}
