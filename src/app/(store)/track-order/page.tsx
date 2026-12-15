import { TrackForm } from "@/components/Tracking";
import { Breadcrumb } from "@/components/ui";

export const metadata = { title: "Track Your Order" };

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  const { no } = await searchParams;
  return (
    <div className="container-site section max-w-4xl pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Track Order" }]} />
      <h1 className="text-h1 mb-2 mt-4">Track your order</h1>
      <p className="mb-8 text-ink-500">Enter your order number and the phone number you used at checkout. No login needed.</p>
      <TrackForm initialNo={no} />
    </div>
  );
}
