/** Shimmer placeholders shaped like the real content. Colours follow the theme and light/dark mode. */

export function Sk({ className = "", rounded = "rounded-lg" }: { className?: string; rounded?: string }) {
  return <div className={`skeleton ${rounded} ${className}`} aria-hidden />;
}

export function SkLines({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2.5 ${className}`} aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <Sk key={i} className={`h-3.5 ${i === lines - 1 ? "w-2/3" : "w-full"}`} rounded="rounded-full" />
      ))}
    </div>
  );
}

export function SkProductCard() {
  return (
    <div aria-hidden>
      <Sk className="aspect-[4/5] w-full" rounded="rounded-[var(--radius-img)]" />
      <div className="mt-4 flex items-start justify-between gap-4 px-1">
        <Sk className="h-5 w-3/5" rounded="rounded-full" />
        <Sk className="h-5 w-14" rounded="rounded-full" />
      </div>
      <Sk className="mx-1 mt-2.5 h-3.5 w-4/5" rounded="rounded-full" />
      <Sk className="mx-1 mt-2 h-3 w-2/5" rounded="rounded-full" />
    </div>
  );
}

export function SkProductGrid({ count = 8, cols = "lg:grid-cols-4" }: { count?: number; cols?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkProductCard key={i} />
      ))}
    </div>
  );
}

function Loading({ children, label = "Loading" }: { children: React.ReactNode; label?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      {children}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <Loading>
      <div className="container-site pt-8">
        <Sk className="h-3.5 w-32" rounded="rounded-full" />
        <Sk className="mt-8 h-14 w-3/4 max-w-2xl" rounded="rounded-2xl" />
        <Sk className="mt-4 h-14 w-1/2 max-w-xl" rounded="rounded-2xl" />
        <SkLines lines={2} className="mt-8 max-w-xl" />
      </div>
      <div className="container-site section">
        <SkProductGrid />
      </div>
    </Loading>
  );
}

export function HomeSkeleton() {
  return (
    <Loading>
      <div className="container-site pt-2">
        <Sk className="h-[min(760px,calc(100svh-140px))] w-full" rounded="rounded-[var(--radius-banner)]" />
      </div>
      <div className="container-site section">
        <Sk className="mb-12 h-12 w-80 max-w-full" rounded="rounded-2xl" />
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <Sk className="aspect-[3/4] w-full" rounded="rounded-[var(--radius-img)]" />
              <Sk className="mt-4 h-5 w-2/3" rounded="rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}

export function ShopSkeleton() {
  return (
    <Loading>
      <div className="bg-ink-0">
        <div className="container-site py-12">
          <Sk className="h-3.5 w-28" rounded="rounded-full" />
          <Sk className="mt-6 h-14 w-80 max-w-full" rounded="rounded-2xl" />
          <SkLines lines={2} className="mt-6 max-w-lg" />
        </div>
      </div>
      <div className="container-site section pt-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <div className="hidden space-y-8 lg:block">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Sk className="h-4 w-28" rounded="rounded-full" />
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 4 }).map((__, j) => (
                    <Sk key={j} className="h-9 w-20" rounded="rounded-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div>
            <div className="mb-6 flex justify-between">
              <Sk className="h-4 w-24" rounded="rounded-full" />
              <Sk className="h-9 w-36" rounded="rounded-full" />
            </div>
            <SkProductGrid count={9} cols="md:grid-cols-3" />
          </div>
        </div>
      </div>
    </Loading>
  );
}

export function ProductSkeleton() {
  return (
    <Loading>
      <div className="container-site pb-16 pt-8">
        <Sk className="h-3.5 w-56" rounded="rounded-full" />
        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <Sk className="aspect-square w-full" rounded="rounded-[var(--radius-banner)]" />
            <div className="mt-3 flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Sk key={i} className="h-20 w-20" rounded="rounded-xl" />
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <div className="flex gap-2">
              <Sk className="h-7 w-24" rounded="rounded-full" />
              <Sk className="h-7 w-24" rounded="rounded-full" />
            </div>
            <Sk className="h-12 w-4/5" rounded="rounded-2xl" />
            <Sk className="h-12 w-3/5" rounded="rounded-2xl" />
            <SkLines lines={2} />
            <Sk className="h-9 w-40" rounded="rounded-xl" />
            <div className="flex gap-2">
              <Sk className="h-11 w-20" rounded="rounded-full" />
              <Sk className="h-11 w-20" rounded="rounded-full" />
            </div>
            <Sk className="h-14 w-full" rounded="rounded-full" />
            <Sk className="h-14 w-full" rounded="rounded-full" />
            <Sk className="h-14 w-full" rounded="rounded-full" />
          </div>
        </div>
      </div>
    </Loading>
  );
}

export function FormSkeleton({ sideCard = true }: { sideCard?: boolean }) {
  return (
    <Loading>
      <div className={`grid gap-8 ${sideCard ? "lg:grid-cols-[1fr_400px]" : ""}`}>
        <div className="space-y-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-5 rounded-2xl border border-ink-200 p-6">
              <Sk className="h-6 w-40" rounded="rounded-full" />
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((__, j) => (
                  <div key={j} className="space-y-2">
                    <Sk className="h-3.5 w-24" rounded="rounded-full" />
                    <Sk className="h-[52px] w-full" rounded="rounded-[14px]" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        {sideCard ? (
          <div className="h-fit space-y-4 rounded-2xl border border-ink-200 p-6">
            <Sk className="h-6 w-32" rounded="rounded-full" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Sk className="h-14 w-14" rounded="rounded-xl" />
                <SkLines lines={2} className="flex-1" />
              </div>
            ))}
            <Sk className="h-14 w-full" rounded="rounded-full" />
          </div>
        ) : null}
      </div>
    </Loading>
  );
}

export function CartSkeleton() {
  return (
    <Loading>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Sk className="h-16 w-full" rounded="rounded-2xl" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-2xl border border-ink-200 p-4">
              <Sk className="h-24 w-24" rounded="rounded-xl" />
              <SkLines lines={2} className="flex-1" />
              <Sk className="h-11 w-28" rounded="rounded-full" />
            </div>
          ))}
        </div>
        <div className="h-fit space-y-4 rounded-2xl border border-ink-200 p-6">
          <SkLines lines={3} />
          <Sk className="h-14 w-full" rounded="rounded-full" />
        </div>
      </div>
    </Loading>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <Loading>
      <SkProductGrid count={count} />
    </Loading>
  );
}

export function AccountSkeleton() {
  return (
    <Loading>
      <div className="container-site section pt-8">
        <Sk className="h-12 w-96 max-w-full" rounded="rounded-2xl" />
        <Sk className="mt-3 h-4 w-48" rounded="rounded-full" />
        <Sk className="mt-8 h-72 w-full" rounded="rounded-[var(--radius-banner)]" />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Sk key={i} className="h-20 w-full" rounded="rounded-2xl" />
            ))}
          </div>
          <Sk className="h-80 w-full" rounded="rounded-2xl" />
        </div>
      </div>
    </Loading>
  );
}

export function AdminSkeleton() {
  return (
    <Loading>
      <Sk className="h-9 w-64" rounded="rounded-xl" />
      <Sk className="mt-3 h-4 w-48" rounded="rounded-full" />
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Sk key={i} className="h-28 w-full" rounded="rounded-2xl" />
        ))}
      </div>
      <div className="mt-8 space-y-2 rounded-2xl border border-ink-200 p-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-2">
            <Sk className="h-10 w-10" rounded="rounded-lg" />
            <Sk className="h-4 flex-1" rounded="rounded-full" />
            <Sk className="h-6 w-20" rounded="rounded-full" />
            <Sk className="h-4 w-16" rounded="rounded-full" />
          </div>
        ))}
      </div>
    </Loading>
  );
}
