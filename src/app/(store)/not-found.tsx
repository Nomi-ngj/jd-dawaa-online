import Link from "next/link";
import { btnClass } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="container-site section flex flex-col items-center gap-5 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/jd-404-illustration.png" alt="" className="w-72 max-w-full" />
      <h1 className="text-h1">Page not found</h1>
      <p className="max-w-md text-ink-500">The page you&apos;re looking for has moved or doesn&apos;t exist. Let&apos;s get you back to something good.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/shop" className={btnClass("primary", "lg")}>Back to Shop</Link>
        <Link href="/" className={btnClass("secondary", "lg")}>Home</Link>
      </div>
    </div>
  );
}
