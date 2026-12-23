import { adminAccount } from "@/lib/secrets";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const configured = Boolean(await adminAccount());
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
          <p className="rounded-xl bg-gold-100 p-4 text-sm text-gold-700">No admin account yet. On the computer that runs the shop, open the project folder and run: npm run admin:reset</p>
        )}
      </div>
    </div>
  );
}
