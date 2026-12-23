"use client";

import { pageImage } from "@/lib/catalog";
import Link from "@/components/Link";
import { btnClass } from "@/components/ui";
import { useT } from "@/components/I18nProvider";

export default function NotFound() {
  const t = useT();
  return (
    <div className="container-site section flex flex-col items-center gap-5 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pageImage("notFound")} alt="" className="w-72 max-w-full" />
      <h1 className="text-h1">{t("page_not_found")}</h1>
      <p className="max-w-md text-ink-500">{t("page_not_found_text")}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/shop" className={btnClass("primary", "lg")}>{t("back_to_shop")}</Link>
        <Link href="/" className={btnClass("secondary", "lg")}>{t("nav_home")}</Link>
      </div>
    </div>
  );
}
