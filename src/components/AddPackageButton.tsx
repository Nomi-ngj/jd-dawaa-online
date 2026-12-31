"use client";

import { useRef, useState } from "react";
import { useStore } from "./StoreProvider";
import { Icon } from "./Icon";
import { useT } from "./I18nProvider";

type Line = { slug: string; name: string; size: string; price: number; image: string };

export function AddPackageButton({ line, small, soldOut }: { line: Line; small?: boolean; soldOut?: boolean }) {
  const { add, toast } = useStore();
  const t = useT();
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      type="button"
      disabled={soldOut}
      onClick={() => {
        add(line, 1, ref.current);
        toast(t("added_to_cart", { name: line.name }));
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className={`group/btn inline-flex items-center rounded-[var(--radius-btn)] bg-gold-500 font-medium text-on-accent transition-[background-color,transform] duration-200 hover:bg-gold-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 ${small ? "h-11 gap-2 px-4 text-sm sm:h-12 sm:px-6 sm:text-[15px]" : "h-14 gap-3 px-8 text-[15px] tracking-[0.03em]"}`}
    >
      {done ? <Icon name="check" size={18} /> : <Icon name="cart" size={18} />}
      {soldOut ? t("out_of_stock") : done ? t("added") : t("add_package_to_cart")}
    </button>
  );
}
