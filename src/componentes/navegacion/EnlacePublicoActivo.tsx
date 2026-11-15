"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Props = {
  href: string;
  className: string;
  children: ReactNode;
  activeClassName?: string;
};

export function EnlacePublicoActivo({
  href,
  className,
  children,
  activeClassName = "bg-brand-amber text-brand-navy",
}: Props) {
  const pathname = usePathname();
  const activo = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <Link
      aria-current={pathname === href ? "page" : undefined}
      className={`${className}${activo ? ` ${activeClassName}` : ""}`}
      href={href}
    >
      {children}
    </Link>
  );
}
