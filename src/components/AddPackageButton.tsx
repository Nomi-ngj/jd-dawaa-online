"use client";

import { useRef, useState } from "react";
import { useStore } from "./StoreProvider";
import { Icon } from "./Icon";
import { useT } from "./I18nProvider";

type Line = { slug: string; name: string; size: string; price: number; image: string };

export function AddPackageButton({ line }: { line: Line }) {
  const { add, toast } = useStore();
  const t = useT();
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        add(line, 1, ref.current);
        toast(t("added_to_cart", { name: line.name }));
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className="group/btn inline-flex h-14 items-center gap-3 rounded-[var(--radius-btn)] bg-gold-500 px-8 text-[15px] font-medium tracking-[0.03em] text-on-accent transition-[background-color,transform] duration-200 hover:bg-gold-300 active:scale-[0.98]"
    >
      {done ? <Icon name="check" size={18} /> : <Icon name="cart" size={18} />}
      {done ? t("added") : t("add_package_to_cart")}
    </button>
  );
}
