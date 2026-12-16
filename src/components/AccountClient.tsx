"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "./AuthForms";
import { Icon } from "./Icon";
import { btnClass } from "./ui";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await api("/api/account/logout");
        router.push("/");
        router.refresh();
      }}
      className={btnClass("ghost", "sm")}
    >
      <Icon name="logout" size={16} /> Sign out
    </button>
  );
}

export function ProfileForm({ firstName, lastName, phone, email }: { firstName: string; lastName: string; phone: string; email: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.currentTarget).entries());
        setLoading(true);
        setMsg(null);
        try {
          await api("/api/account/profile", d);
          setMsg({ ok: true, text: "Saved" });
          (e.target as HTMLFormElement).querySelectorAll<HTMLInputElement>("input[type=password]").forEach((i) => (i.value = ""));
          router.refresh();
        } catch (x) {
          setMsg({ ok: false, text: (x as Error).message });
        }
        setLoading(false);
      }}
    >
      <div><label className="label" htmlFor="p-first">First name</label><input id="p-first" name="firstName" defaultValue={firstName} required className="input" /></div>
      <div><label className="label" htmlFor="p-last">Last name</label><input id="p-last" name="lastName" defaultValue={lastName} className="input" /></div>
      <div><label className="label" htmlFor="p-email">Email</label><input id="p-email" value={email} disabled className="input bg-ink-50 text-ink-500" /></div>
      <div><label className="label" htmlFor="p-phone">Mobile</label><input id="p-phone" name="phone" defaultValue={phone} className="input" /></div>
      <div><label className="label" htmlFor="p-cur">Current password</label><input id="p-cur" name="currentPassword" type="password" autoComplete="current-password" className="input" placeholder="Only to change password" /></div>
      <div><label className="label" htmlFor="p-new">New password</label><input id="p-new" name="newPassword" type="password" autoComplete="new-password" className="input" placeholder="8+ characters" /></div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className={btnClass("primary")} disabled={loading}>{loading ? "Saving…" : "Save changes"}</button>
        {msg ? <span className={`text-sm ${msg.ok ? "text-herb-600" : "text-danger"}`}>{msg.text}</span> : null}
      </div>
    </form>
  );
}
