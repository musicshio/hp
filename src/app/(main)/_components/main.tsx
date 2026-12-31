"use client";
import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function Main({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [startedAtTop] = useState(pathname === "/");
  return <main className={startedAtTop ? undefined : "site-enter"}>{children}</main>;
}
