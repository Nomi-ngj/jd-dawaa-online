import { redirect } from "next/navigation";
import { AuthCard } from "@/components/AuthForms";
import { currentCustomerId } from "@/lib/customer";
import { getT } from "@/lib/i18n/server";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { title: (await getT(lang))("create_your_account"), robots: { index: false } };
}

export default async function Page({ params, searchParams }: P) {
  const { lang } = await params;
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (await currentCustomerId()) redirect(safeNext.startsWith(`/${lang}/`) ? safeNext : `/${lang}${safeNext}`);
  return (
    <div className="relative overflow-hidden">
      <div className="container-site section relative">
        <AuthCard mode="register" next={safeNext} />
      </div>
    </div>
  );
}
