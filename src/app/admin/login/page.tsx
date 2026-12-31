import { adminAccount } from "@/lib/secrets";
import { GlassRim } from "@/components/GlassRim";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const configured = Boolean(await adminAccount());
  return (
    <div className="glass-room tone-fixed relative isolate flex min-h-svh items-center justify-center overflow-hidden p-4">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <span className="glass-light glass-light-1" />
        <span className="glass-light glass-light-2" />
        <span className="glass-light glass-light-3" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none" stroke="var(--t-accent)" strokeWidth="1.6">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} opacity={0.95 - i * 0.1} transform={`translate(500 560) scale(${0.5 + i * 0.26}) translate(-500 -560)`} vectorEffect="non-scaling-stroke" d="M320 860V500C320 390 440 350 500 200C560 350 680 390 680 500V860Z" />
          ))}
        </svg>
      </div>
      <div className="glass-card">
        <GlassRim id="glass-login" />
        <div className="mb-6 flex items-center gap-3">
          <span className="glass-chip grid h-12 w-12 place-items-center font-display text-xl">JD</span>
          <div>
            <p className="font-display text-xl font-bold">JD Admin</p>
            <p className="text-sm text-white/75">Sign in to manage your store</p>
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
