"use client";

import NextLink from "next/link";
import { forwardRef, type ComponentProps } from "react";
import { useI18n } from "./I18nProvider";

/** next/link that keeps the visitor in their language: href="/shop" goes to /ur/shop for Urdu. */
const Link = forwardRef<HTMLAnchorElement, ComponentProps<typeof NextLink>>(function Link({ href, ...rest }, ref) {
  const { href: h } = useI18n();
  const to = typeof href === "string" ? h(href) : href;
  return <NextLink ref={ref} href={to} {...rest} />;
});
export default Link;
