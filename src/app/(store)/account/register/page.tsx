import { redirect } from "next/navigation";
import { AuthCard } from "@/components/AuthForms";
import { currentCustomerId } from "@/lib/customer";
import { LeafDecor } from "@/components/ui";

export const metadata = { title: "Create account", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (await currentCustomerId()) redirect(safeNext);
  return (
    <div className="relative overflow-hidden">
      <LeafDecor className="absolute -left-10 top-10 h-72 w-72 text-herb-200/50" />
      <div className="container-site section relative">
        <AuthCard mode="register" next={safeNext} />
      </div>
    </div>
  );
}
