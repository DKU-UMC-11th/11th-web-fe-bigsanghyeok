"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function FooterVisibility({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return ["/search", "/login", "/signup", "/my/edit"].includes(pathname)
    ? null
    : children;
}
