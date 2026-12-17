"use client";

import { useRouter } from "next/navigation";
import { useLangRouter } from "./useLangRouter";
import { useI18n, useT } from "./I18nProvider";
import { useState } from "react";
import { api } from "./AuthForms";
import { Icon } from "./Icon";
import { btnClass } from "./ui";

export function LogoutButton() {
  const router = useLangRouter();
  const t = useT();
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
      <Icon name="logout" size={16} /> {t("sign_out")}
    </button>
  );
}

export function ProfileForm({ firstName, lastName, phone, email }: { firstName: string; lastName: string; phone: string; email: string }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t, tm } = useI18n();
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
          setMsg({ ok: true, text: t("saved") });
          (e.target as HTMLFormElement).querySelectorAll<HTMLInputElement>("input[type=password]").forEach((i) => (i.value = ""));
          router.refresh();
        } catch (x) {
          setMsg({ ok: false, text: tm((x as Error).message) });
        }
        setLoading(false);
      }}
    >
      <div><label className="label" htmlFor="p-first">{t("first_name")}</label><input id="p-first" name="firstName" defaultValue={firstName} required className="input" /></div>
      <div><label className="label" htmlFor="p-last">{t("last_name")}</label><input id="p-last" name="lastName" defaultValue={lastName} className="input" /></div>
      <div><label className="label" htmlFor="p-email">{t("email")}</label><input id="p-email" value={email} disabled className="input bg-ink-50 text-ink-500" /></div>
      <div><label className="label" htmlFor="p-phone">{t("mobile")}</label><input id="p-phone" name="phone" defaultValue={phone} className="input" /></div>
      <div><label className="label" htmlFor="p-cur">{t("current_password")}</label><input id="p-cur" name="currentPassword" type="password" autoComplete="current-password" className="input" placeholder={t("only_to_change_password")} /></div>
      <div><label className="label" htmlFor="p-new">{t("new_password")}</label><input id="p-new" name="newPassword" type="password" autoComplete="new-password" className="input" placeholder={t("password_placeholder")} /></div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className={btnClass("primary")} disabled={loading}>{loading ? t("saving") : t("save_changes")}</button>
        {msg ? <span className={`text-sm ${msg.ok ? "text-herb-600" : "text-danger"}`}>{msg.text}</span> : null}
      </div>
    </form>
  );
}
