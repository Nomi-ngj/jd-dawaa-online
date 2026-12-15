export const metadata = { title: { default: "Admin", template: "%s | JD Admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-ink-100 text-ink-800">{children}</div>;
}
