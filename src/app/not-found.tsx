import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/jd-404-illustration.png" alt="" className="w-72 max-w-full" />
      <h1 className="text-h1">Page not found</h1>
      <p className="max-w-md text-ink-500">The page you&apos;re looking for has moved or doesn&apos;t exist.</p>
      <Link href="/" className="inline-flex h-12 items-center rounded-full bg-brand-500 px-6 font-semibold text-white hover:bg-brand-600">Back to Home</Link>
    </div>
  );
}
